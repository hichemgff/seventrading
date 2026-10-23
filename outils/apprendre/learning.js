/* ══════════════════════════════════════════════════════════════════
   LEARNING — la bibliothèque du trader (vue « learning », hôte #lrn ; outils/apprendre/)
   Choix de l'utilisateur (23 octobre 2026) : « refais la section dictionnaire, nomme-la Learning et mets le
   dictionnaire dedans ; une bibliothèque de connaissances sur le trading ». Au style d'Apple, comme le reste du site.
   En haut le pupitre (le mot « LEARNING » géant, le seul de la page) : le titre, la recherche de toute la
   bibliothèque (#lrn-q : leçons, stratégies, annonces, termes, prop firms ; dans l'onglet Dictionnaire, les termes
   seulement, et elle filtre la liste) et ta progression. Puis quatre onglets (le sélecteur segmenté d'Apple) :
   - Accueil : reprendre ta lecture (ou commencer), les parcours, la leçon et le terme du jour, les rayons, réviser ;
   - Bibliothèque : les rayons et leurs leçons (filtres : rayon, niveau), les stratégies (EQ_STRATS de l'équation),
     l'annuaire des annonces (MT_NX_IND du Mode Trading) et les prop firms une par une (le guide du comparateur) ;
   - Dictionnaire : le lexique de dico.js (catégories, A → Z, la fiche #dc2-fiche) ;
   - Entraînement : les cartes mémoire et le quiz du lexique (dico.js), le quiz des leçons.
   Une leçon, un parcours ou une annonce s'ouvrent en pleine page (#lrn-page) ; « ‹ Learning » (ou Échap) ramène à
   l'endroit quitté. Les leçons (LRN_LECONS) sont écrites dans lecons-*.js. Des définitions et des méthodes décrites,
   jamais un conseil d'achat ou de vente ni une promesse de gain.
   Données : data.apprendre (celles du dictionnaire) gagne lecons:{id:{vu, lu, q, qt}}, signets:[id], der:{id, at}
   et lquiz:{meilleur, faits, dernier, der}.
   ══════════════════════════════════════════════════════════════════ */
var LRN_LECONS=window.LRN_LECONS||[];
var LRN={onglet:'accueil',page:null,ray:'tous',niv:0,q:'',sel:-1,res:null,pos:{},retour:null,io:null,qz:null,lq:null,ouvertA:0,_garde:0};
var LRN_ONGLETS=[['accueil','Accueil','Accueil','tous'],['biblio','Bibliothèque','Leçons','livre'],['dico','Dictionnaire','Lexique','lexique'],['ent','Entraînement','Réviser','cartes']];
var LRN_NIV=['','Débutant','Intermédiaire','Avancé'];
var LRN_RAYONS=[
  {k:'prop',n:'Les prop firms',p:'Comment ça marche, de l’achat du challenge au payout.',c:'#74B2F8',ic:'firme'},
  {k:'risque',n:'Le risque',p:'Durer d’abord, gagner ensuite : taille, stop, espérance.',c:'#FD6CD4',ic:'bouclier'},
  {k:'futures',n:'Les futures',p:'Le marché que tu trades, contrat par contrat.',c:'#4F76E2',ic:'globe'},
  {k:'ordres',n:'Les ordres',p:'Entrer et sortir proprement, sans perdre ton edge en route.',c:'#DCDFE5',ic:'eclair'},
  {k:'marche',n:'Lire le marché',p:'Bougies, structure, niveaux, VWAP et volatilité.',c:'#A852F1',ic:'bougies'},
  {k:'macro',n:'Macro et annonces',p:'Les chiffres et la Fed qui font bouger les indices.',c:'#F87103',ic:'annonce'},
  {k:'mental',n:'Le mental',p:'Ce qui se joue entre tes deux oreilles.',c:'#FDBDD7',ic:'cerveau'},
  {k:'progres',n:'Progresser',p:'Ton journal, tes chiffres, ton edge.',c:'#C2B5FD',ic:'part'},
  {k:'swing',n:'Le swing',p:'Garder une position la nuit et le week-end.',c:'#9E7E60',ic:'lune'},
  {k:'strategies',n:'Les stratégies',p:'Dix méthodes connues, décrites pas à pas, celles de l’équation du risque.',c:'#A96A82',ic:'cible'},
  {k:'annonces',n:'L’annuaire des annonces',p:'Chaque chiffre économique américain : ce qu’il mesure, pourquoi il compte, ce qu’il fait d’habitude au Nasdaq.',c:'#F87103',ic:'calendrier',auto:1},
  {k:'firmes',n:'Les prop firms, une par une',p:'Le guide de chaque prop firm du comparateur : ses formules, ses règles, ses payouts.',c:'#74B2F8',ic:'banque',auto:1}
];
/* Les parcours : des leçons dans un ordre pensé, du premier pas au plus fin. */
var LRN_PARCOURS=[
  {i:'debuter',t:'Débuter en prop firm',p:'Les bases pour aborder ton premier challenge : la firme, ses règles, ton risque, ton contrat, ta routine.',r:'prop',
    l:['pf-modele','pf-challenge','pf-drawdown','rq-base','rq-taille','fu-tick','or-types','me-routine']},
  {i:'risque',t:'Maîtriser son risque',p:'De la taille de position au risque de ruine : tout ce qui te fait durer.',r:'risque',
    l:['rq-base','rq-taille','rq-r','rq-stop','rq-esperance','rq-journee','rq-ruine']},
  {i:'payout',t:'Du challenge au payout',p:'Valider, passer financé, puis retirer : chaque règle qui se dresse en chemin.',r:'prop',
    l:['pf-challenge','pf-dll','me-pression','pf-finance','pf-payout','pf-choisir','pf-copie']},
  {i:'futures',t:'Comprendre les futures',p:'Le contrat, ses ticks, ses horaires, ses échéances : le terrain de jeu des prop firms.',r:'futures',
    l:['fu-contrat','fu-tick','fu-micro','fu-horaires','fu-indices','fu-echeance','or-carnet']},
  {i:'marche',t:'Lire le marché',p:'Des bougies au profil de volume : voir ce que fait le prix, sans boule de cristal.',r:'marche',
    l:['lm-bougies','lm-structure','lm-niveaux','lm-vwap','lm-volatilite','lm-ouverture','lm-volume']},
  {i:'annonces',t:'Trader les jours d’annonces',p:'Le calendrier, l’inflation, l’emploi, la Fed, les résultats : les heures où tout s’accélère.',r:'macro',
    l:['ma-calendrier','ma-inflation-emploi','ma-fed','ma-news','ma-resultats','st-annonces']},
  {i:'mental',t:'Le mental du trader',p:'Le tilt, la peur de rater, la variance, la fatigue : garder la tête froide.',r:'mental',
    l:['me-tilt','me-fomo','me-variance','me-forme','me-routine','pg-journal','pg-revue']},
  {i:'progresser',t:'Mesurer pour progresser',p:'Tenir ton journal, lire tes chiffres, trouver ce qui marche vraiment chez toi.',r:'progres',
    l:['pg-journal','pg-chiffres','rq-esperance','pg-echantillon','pg-edge','pg-revue']},
  {i:'swing',t:'Passer au swing',p:'Tenir une position plusieurs jours : la nuit, le week-end, les gaps et ton plan.',r:'swing',
    l:['sw-bases','sw-weekend','sw-plan','fu-echeance','lm-volatilite']}
];
/* Les endroits de Minotor où une leçon sert (en plus de DICO_MINOTOR du lexique). */
var LRN_MINOTOR={
  demo:['Les comptes démo','Entraîne-toi aux règles d’une firme',function(){if(typeof openPhase==='function')openPhase('demo')}],
  strat:['Ta stratégie dans l’équation','Choisis-la, ou écris la tienne',function(){if(typeof ouvrirRituel==='function'){ouvrirRituel();setTimeout(function(){if(typeof eqStratOuvrir==='function')eqStratOuvrir()},260)}}],
  commu:['La Communauté','Compare tes séances à celles des autres',function(){switchView('commu')}],
  ajout:['Ajouter un compte','Firme, formule, taille : les règles se remplissent',function(){if(typeof addAccount==='function')addAccount();else if(typeof openPhase==='function')openPhase('challenge')}]
};
var LRN_MDIT={eq:'Ton plan du jour, compte par compte',disc:'Tes règles, cochées le soir',chal:'Tes challenges en cours',fin:'Tes comptes financés',live:'Tes comptes live',
  cmp:'Plus de 600 comptes, comparés',stats:'Ton edge, tes horaires, tes erreurs',cal:'Chaque jour, son P&L',mt:'Ta salle pendant la séance',compta:'Tes payouts et tes dépenses',
  coffre:'Tes payouts et leurs certificats',obj:'Pour la semaine ou le mois',cycles:'Tes achats de comptes, planifiés',swing:'Tes positions et ton plan de la semaine'};
var LRN_MIC={eq:'eq',disc:'bouclier',chal:'cible',fin:'carte',live:'live',cmp:'comparer',stats:'stats',cal:'calendrier',mt:'ecran',compta:'compta',coffre:'coffre',obj:'drapeau',
  cycles:'firme',swing:'lune',demo:'demo',strat:'eq',commu:'traders',ajout:'plus'};
/* Quand tombent les annonces les plus suivies (heure de New York ; Paris : six heures de plus, cinq deux semaines par an). */
var LRN_ANN_QUAND={
  cpi_core:'Avec l’inflation (CPI), chaque mois, en général autour du 10 au 15, à 8:30 à New York (14:30 à Paris).',
  cpi:'Chaque mois, en général autour du 10 au 15, à 8:30 à New York (14:30 à Paris), publiée par le Bureau of Labor Statistics.',
  ppi_core:'Avec les prix à la production (PPI), chaque mois, souvent la veille ou le lendemain du CPI, à 8:30 à New York.',
  ppi:'Chaque mois, souvent la veille ou le lendemain du CPI, à 8:30 à New York (14:30 à Paris).',
  pce_core:'Avec les revenus et les dépenses des ménages, vers la fin du mois, à 8:30 à New York (14:30 à Paris).',
  pce:'Vers la fin du mois, à 8:30 à New York (14:30 à Paris), publiée par le Bureau of Economic Analysis.',
  salaires:'Avec le rapport sur l’emploi (NFP), le premier vendredi du mois en général, à 8:30 à New York.',
  nfp:'Le premier vendredi du mois en général, à 8:30 à New York (14:30 à Paris), avec le taux de chômage et les salaires.',
  chomage:'Avec le rapport sur l’emploi (NFP), le premier vendredi du mois en général, à 8:30 à New York.',
  claims:'Chaque jeudi, à 8:30 à New York (14:30 à Paris).',
  adp:'Le mercredi qui précède le rapport sur l’emploi, en général, à 8:15 à New York.',
  jolts:'Chaque mois, en début de mois, à 10:00 à New York (16:00 à Paris), avec deux mois de décalage sur les données.',
  retail:'Chaque mois, vers le milieu du mois, à 8:30 à New York (14:30 à Paris).',
  gdp:'Chaque trimestre, une première estimation à la fin du mois qui suit le trimestre, à 8:30 à New York, puis deux révisions.',
  ism_manu:'Le premier jour ouvré du mois, à 10:00 à New York (16:00 à Paris).',
  ism_serv:'Le troisième jour ouvré du mois en général, à 10:00 à New York (16:00 à Paris).',
  umich:'Deux fois par mois : une première lecture vers le milieu du mois, la finale à la fin, à 10:00 à New York.',
  umich_inf:'Avec le moral des ménages de l’université du Michigan, deux fois par mois, à 10:00 à New York.',
  conf:'Le dernier mardi du mois en général, à 10:00 à New York (16:00 à Paris).',
  fed_taux:'À la fin de chacune des huit réunions de l’année : le communiqué à 14:00 à New York (20:00 à Paris), la conférence de presse à 14:30.',
  fomc:'Le président de la Fed parle à 14:30 à New York, une demi-heure après chaque décision ; les minutes de la réunion sortent trois semaines plus tard, à 14:00.',
  beige:'Huit fois par an, deux semaines avant chaque réunion de la Fed, à 14:00 à New York.',
  petrole_stocks:'Chaque mercredi, à 10:30 à New York (16:30 à Paris), publiés par l’EIA.',
  durables:'Chaque mois, vers la fin du mois, à 8:30 à New York.'
};
/* Les termes du lexique qui vont avec une annonce. */
var LRN_ANN_TERMES={cpi_core:['cpi','consensus'],cpi:['cpi','consensus'],ppi_core:['ppi'],ppi:['ppi'],pce_core:['pce'],pce:['pce'],nfp:['nfp'],salaires:['nfp'],chomage:['nfp'],
  claims:['jobless'],jolts:['jolts'],retail:['ventes-detail'],gdp:['pib'],gdp_prix:['pib'],ism_manu:['ism'],ism_serv:['ism'],ism_prix:['ism'],fed_taux:['fomc','taux-directeur','fed-funds-futures'],
  fomc:['fomc','hawkish-dovish','dot-plot'],fed_discours:['fed','hawkish-dovish'],beige:['fed'],petrole_stocks:['stocks-petrole','cl'],adjudication:['taux-10-ans']};
var LRN_ANN_FAM={inflation:'L’inflation',emploi:'L’emploi',croissance:'La croissance',fed:'La Fed',taux:'Les taux',immobilier:'L’immobilier',petrole:'Le pétrole',budget:'Le budget'};
var LRN_ANN_AMP={forte:'Impact fort',moyenne:'Impact moyen',faible:'Impact faible'};

var LRN_ICO={
  tous:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  livre:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
  lexique:'<path d="M5 4.5h11a3 3 0 013 3v12H8a3 3 0 01-3-3z"/><path d="M5 16.5a3 3 0 013-3h11M9 8.5h6"/>',
  cartes:'<rect x="3" y="7" width="13" height="14" rx="2.5"/><path d="M8 3.5h10.5A2.5 2.5 0 0121 6v11"/>',
  quiz:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.8h.01"/>',
  signet:'<path d="M7 4h10a1 1 0 011 1v15l-6-4-6 4V5a1 1 0 011-1z"/>',
  signetp:'<path d="M7 4h10a1 1 0 011 1v15l-6-4-6 4V5a1 1 0 011-1z" fill="currentColor"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  coche:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  croix:'<path d="M7 7l10 10M17 7L7 17"/>',
  fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  gauche:'<path d="M15 6l-6 6 6 6"/>',droite:'<path d="M9 6l6 6-6 6"/>',
  retour:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  lire:'<path d="M8 5.5v13l10.5-6.5z"/>',
  plan:'<path d="M9 4.5l-5 2v13l5-2 6 2 5-2v-13l-5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
  trophee:'<circle cx="12" cy="9" r="5.5"/><path d="M9 13.8L7.5 21l4.5-2.5 4.5 2.5-1.5-7.2"/>',
  savoir:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>',
  alerte:'<path d="M12 3.5l9 15.5H3z"/><path d="M12 9.5v4.5M12 16.8h.01"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8h.01"/>',
  loupe:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  liste:'<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  flamme:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2.2 1-3.7 2.3-4.8.2 1.6 1 2.6 2 3 .1-3.2-.3-5.6.7-8.2z"/>',
  firme:'<path d="M4 21h16M6 21V8l6-4 6 4v13"/><path d="M10 21v-5h4v5M9.5 11h.01M14.5 11h.01"/>',
  banque:'<path d="M3.5 9.5L12 4l8.5 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3.5 20.5h17"/>',
  bouclier:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
  eclair:'<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  bougies:'<path d="M7 3v4M7 15v6M17 5v3M17 17v4"/><rect x="5" y="7" width="4" height="8" rx="1"/><rect x="15" y="8" width="4" height="9" rx="1"/>',
  annonce:'<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11"/>',
  cerveau:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>',
  part:'<path d="M12 3.5a8.5 8.5 0 108.5 8.5H12z"/><path d="M15 3.8A8.5 8.5 0 0120.2 9H15z"/>',
  lune:'<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>',
  eq:'<path d="M5 8h6M8 5v6M13 8h6M5 16h6M13 15h6M13 18h6"/>',
  carte:'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M15.5 15h2.5"/>',
  live:'<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 000 7M15.5 8.5a5 5 0 010 7M5.6 5.6a9 9 0 000 12.8M18.4 5.6a9 9 0 010 12.8"/>',
  comparer:'<path d="M4 7.5h14.5M15 4l3.5 3.5L15 11"/><path d="M20 16.5H5.5M9 13l-3.5 3.5L9 20"/>',
  stats:'<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7" rx="1"/><rect x="11" y="6" width="3" height="12" rx="1"/><rect x="16" y="13.5" width="3" height="4.5" rx="1"/>',
  ecran:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
  compta:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  coffre:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="12" cy="12" r="3.2"/>',
  drapeau:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  demo:'<circle cx="12" cy="12" r="8.5"/><path d="M10 8.5v7l5.5-3.5z"/>',
  traders:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14.5a5 5 0 014 5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  pas:'<path d="M10 6.5h10M10 12h10M10 17.5h10"/><path d="M4 5.5l1.5-1v4M3.8 13.5c.4-1.6 2.9-1.4 2.6.2-.2.9-2.6 2.1-2.6 2.3h2.8M4 18.5c1.8-.7 2.8.3 2 1.1M4.2 21c1.4.7 2.8-.1 2.2-1.2"/>'
};
var LRN_SF={tous:'square_grid_2x2',livre:'book',lexique:'book',cartes:'rectangle_stack',quiz:'question_circle',signet:'bookmark',signetp:'bookmark_fill',horloge:'clock',
  coche:'checkmark',croix:'xmark',fleche:'arrow_right',gauche:'chevron_left',droite:'chevron_right',retour:'chevron_left',lire:'play_fill',plan:'map',trophee:'rosette',
  savoir:'lightbulb',alerte:'exclamationmark_triangle',info:'info_circle',loupe:'search',liste:'list_bullet',calendrier:'calendar',flamme:'flame',firme:'building_2',
  banque:'building_columns',bouclier:'checkmark_shield',globe:'globe',eclair:'bolt',bougies:'chart_bar_alt_fill',annonce:'speaker_3',cerveau:'lightbulb',part:'chart_pie',
  lune:'moon',cible:'scope',eq:'function',carte:'creditcard',live:'dot_radiowaves_left_right',comparer:'arrow_right_arrow_left',stats:'chart_bar',ecran:'desktopcomputer',
  compta:'money_dollar_circle',coffre:'lock_shield',drapeau:'flag',demo:'play_circle',traders:'person_2',plus:'plus',pas:'list_number'};
/* Le symbole façon SF Symbols quand le style Apple l'a (outils/apple/symboles.js), sinon le tracé au trait. */
function lrnIco(k,cls){
  if(typeof jdSF==='function'&&typeof JD_SF==='object'&&LRN_SF[k]&&JD_SF[LRN_SF[k]])return jdSF(LRN_SF[k],'lrn-sf'+(cls?' '+cls:''));
  return '<svg class="lrn-tr'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(LRN_ICO[k]||'')+'</svg>';
}

/* ── Petits outils (ceux du dictionnaire : dicoE, dicoT, dicoNorm…) ── */
function lrnRayon(k){for(var i=0;i<LRN_RAYONS.length;i++)if(LRN_RAYONS[i].k===k)return LRN_RAYONS[i];return LRN_RAYONS[0]}
function lrnStyle(r){r=typeof r==='string'?lrnRayon(r):r;return '--c:'+r.c}
function lrnHash(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%2147483647;return h}
function lrnMaintenant(){var n=typeof parisNow==='function'?parisNow():new Date();var p=function(x){return (x<10?'0':'')+x};return dicoAuj()+' '+p(n.getHours())+':'+p(n.getMinutes())}
/* Le texte d'une leçon : **gras**, [[terme|libellé]] (la fiche du lexique), {{leçon|libellé}} (une autre leçon). */
function lrnInline(s){
  var h=dicoT(s);
  h=h.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
  h=h.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g,function(m,id,lab){
    var t=dicoTerme(id);if(!t)return lab||id;
    return '<a class="lrn-tl" href="#lexique-'+id+'" data-ouvrir="'+id+'" data-tip="'+dicoE(t.t+' : '+dicoPhrase1(t.d))+'">'+(lab||dicoT(t.t))+'</a>'});
  h=h.replace(/\{\{([a-z0-9-]+)(?:\|([^}]+))?\}\}/g,function(m,id,lab){
    var l=lrnLecon(id);if(!l)return lab||id;
    return '<a class="lrn-ll" href="#lecon-'+id+'" data-lrn-ouvrir="'+id+'" data-tip="La leçon : '+dicoE(l.t)+'">'+(lab||dicoT(l.t))+'</a>'});
  return h;
}
/* Le texte d'un bouton (une réponse du quiz) : le gras, sans lien dedans. */
function lrnInlineNu(s){return lrnInline(String(s||'').replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g,'$1').replace(/\{\{[a-z0-9-]+\|([^}]+)\}\}/g,'$1'))}
function lrnTexte(s){return String(s||'').replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g,'$1').replace(/\[\[([a-z0-9-]+)\]\]/g,function(m,id){var t=dicoTerme(id);return t?t.t:id})
  .replace(/\{\{[a-z0-9-]+\|([^}]+)\}\}/g,'$1').replace(/\{\{([a-z0-9-]+)\}\}/g,function(m,id){var l=lrnLecon(id);return l?l.t:id}).replace(/\*\*/g,'')}

/* ── Les leçons ── */
var _lrnAnn=null,_lrnIdx=null,_lrnTxt={};
function lrnAnnonces(){
  if(_lrnAnn)return _lrnAnn;
  if(typeof MT_NX_IND==='undefined'||!Array.isArray(MT_NX_IND))return [];
  _lrnAnn=MT_NX_IND.map(function(x){return {i:'ann-'+x.k.replace(/_/g,'-'),r:'annonces',ann:x,t:x.n,s:x.quoi,k:(x.fam||'')+' '+(LRN_ANN_FAM[x.fam]||'')}});
  return _lrnAnn;
}
function lrnToutes(){return LRN_LECONS.concat(lrnAnnonces())}
function lrnLecon(id){
  if(!_lrnIdx||_lrnIdx._n!==LRN_LECONS.length+lrnAnnonces().length){_lrnIdx={_n:LRN_LECONS.length+lrnAnnonces().length};lrnToutes().forEach(function(l){_lrnIdx[l.i]=l})}
  return _lrnIdx[id]||null;
}
function lrnDuRayon(k){return lrnToutes().filter(function(l){return l.r===k})}
function lrnParcoursDe(id){for(var i=0;i<LRN_PARCOURS.length;i++)if(LRN_PARCOURS[i].i===id)return LRN_PARCOURS[i];return null}
function lrnPcLecons(p){return p.l.map(lrnLecon).filter(Boolean)}
/* Le texte entier d'une leçon (la recherche, le temps de lecture). */
function lrnPlein(l){
  if(_lrnTxt[l.i])return _lrnTxt[l.i];
  var t=[l.t,l.s];
  (l.b||[]).forEach(function(b){
    if(b[0]==='p'||b[0]==='h')t.push(b[1]);
    else if(b[0]==='l'||b[0]==='o')t.push((b[1]||[]).join(' '));
    else if(b[0]==='x')t.push(b[1],(b[2]||[]).map(function(r){return Array.isArray(r)?r.join(' '):r}).join(' '));
    else if(b[0]==='i')t.push(b[2]);
    else if(b[0]==='t')t.push((b[1]||[]).join(' '),(b[2]||[]).map(function(r){return r.join(' ')}).join(' '));
  });
  (l.a||[]).forEach(function(x){t.push(x)});
  if(l.ann)t.push(l.ann.pq,l.ann.tH,l.ann.tB);
  var s=lrnTexte(t.join(' '));
  return (_lrnTxt[l.i]=s);
}
function lrnMinutes(l){
  if(l.ann)return 1;
  var n=lrnPlein(l).split(/\s+/).length+((l.q||[]).length*30);
  return Math.max(2,Math.round(n/210));
}
function lrnPcMinutes(p){return lrnPcLecons(p).reduce(function(a,l){return a+lrnMinutes(l)},0)}

/* ── Les données du membre ── */
function lrnD(){
  var a=dicoD();
  if(!a.lecons||typeof a.lecons!=='object'||Array.isArray(a.lecons))a.lecons={};
  if(!Array.isArray(a.signets))a.signets=[];
  if(!a.lquiz||typeof a.lquiz!=='object')a.lquiz={meilleur:0,faits:0};
  return a;
}
function lrnEtat(id){var x=lrnD().lecons[id];return !x?'':x.lu?'lue':x.vu?'cours':''}
function lrnLues(L){var a=lrnD().lecons;return (L||lrnToutes()).filter(function(l){return a[l.i]&&a[l.i].lu}).length}
function lrnEstSignet(id){return lrnD().signets.indexOf(id)>=0}
function lrnVoir(id){var a=lrnD(),x=a.lecons[id]||(a.lecons[id]={});x.vu=dicoAuj();a.der={id:id,at:lrnMaintenant()};dicoSauver()}
function lrnMarquerLue(id){
  var a=lrnD(),x=a.lecons[id]||(a.lecons[id]={});if(x.lu)return false;
  x.lu=dicoAuj();if(!x.vu)x.vu=x.lu;dicoSerieTouche();dicoSauver();return true;
}
function lrnSignet(id){
  var a=lrnD(),p=a.signets.indexOf(id);if(p>=0)a.signets.splice(p,1);else a.signets.push(id);dicoSauver();
  var on=p<0;
  document.querySelectorAll('[data-lrn-signet="'+id+'"]').forEach(function(b){
    b.setAttribute('aria-pressed',on?'true':'false');var lab=on?'Retirer des signets':'Garder en signet';
    b.setAttribute('data-tip',lab);if(!b.classList.contains('lg'))b.setAttribute('aria-label',lab+' : '+((lrnLecon(id)||{}).t||''));
    b.innerHTML=lrnIco(on?'signetp':'signet')+(b.classList.contains('lg')?'<span>'+(on?'En signet':'Garder en signet')+'</span>':'');
    if(on&&!dicoCalme()){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}});
  if(LRN.onglet==='biblio'&&LRN.ray==='_sig'&&!LRN.page)lrnOngletRendre();
}
/* Le parcours en cours : le premier qui a une leçon lue sans être fini, sinon null. */
function lrnPcAvance(p){var L=lrnPcLecons(p);return {n:L.length,lues:lrnLues(L),suite:L.filter(function(l){return lrnEtat(l.i)!=='lue'})[0]||null}}
function lrnPcEnCours(){
  var a=lrnD(),der=a.der&&lrnLecon(a.der.id),best=null;
  LRN_PARCOURS.forEach(function(p){var v=lrnPcAvance(p);if(v.lues>0&&v.lues<v.n){var dedans=der&&p.l.indexOf(der.i)>=0;if(!best||dedans&&!best.dedans)best={p:p,v:v,dedans:dedans}}});
  return best;
}
/* La leçon du jour : une par jour de Paris, toutes vues avant qu'une revienne. */
function lrnDuJour(iso){
  var L=LRN_LECONS.filter(function(l){return l.r!=='strategies'});if(!L.length)return null;
  var n=L.length,j=Math.round(Date.parse((iso||dicoAuj())+'T00:00:00Z')/864e5);
  return L[(((j*53+11)%n)+n)%n];
}

/* ══════ Le rendu ══════ */
function lrnRendre(){
  var h=document.getElementById('lrn');if(!h)return;
  if(!h.dataset.pret)lrnSquelette(h);
  var m=document.getElementById('lrn-maison'),pg=document.getElementById('lrn-page');
  if(LRN.page){m.hidden=true;pg.hidden=false;lrnPageRendre()}
  else{lrnObsStop();pg.hidden=true;pg.innerHTML='';m.hidden=false;lrnHautMaj();lrnTabsMaj();lrnOngletRendre()}
  if(window.lrnEntree){
    window.lrnEntree=0;
    if(!dicoCalme()&&!LRN._sync){h.classList.remove('lrn-anim','dc2-anim');void h.offsetWidth;h.classList.add('lrn-anim','dc2-anim');clearTimeout(LRN._an);LRN._an=setTimeout(function(){h.classList.remove('lrn-anim','dc2-anim')},2400)}
  }
}
function lrnSquelette(h){
  h.dataset.pret='1';
  h.innerHTML='<div class="lrn-maison" id="lrn-maison">'
    +'<section class="lrn-salle" id="lrn-salle" aria-labelledby="lrn-h1">'
      +'<div class="lrn-s-fond" aria-hidden="true"><b class="lrn-s-mot">LEARNING</b></div>'
      +'<div class="lrn-s-g">'
        +'<div class="lrn-sur" id="lrn-sur"></div>'
        +'<h1 id="lrn-h1">La bibliothèque du trader</h1>'
        +'<p class="lrn-s-p">Les prop firms, le risque, les futures, le marché et le mental, expliqués simplement, avec des exemples chiffrés. Des parcours pour avancer pas à pas, un dictionnaire et de quoi réviser.</p>'
        +'<div class="dc2-q lrn-q">'+dicoIco('loupe')
          +'<input id="lrn-q" type="search" role="combobox" aria-expanded="false" aria-controls="lrn-res" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Chercher : drawdown, CPI, VWAP…" aria-label="Chercher dans Learning">'
          +'<div class="dc2-res lrn-res" id="lrn-res" role="listbox" aria-label="Ce que Learning a trouvé" hidden></div></div>'
      +'</div>'
      +'<div class="lrn-s-d" id="lrn-prog"></div>'
    +'</section>'
    +'<div class="lrn-bar" id="lrn-bar"><div class="lrn-tabs" role="tablist" aria-label="Learning">'
      +LRN_ONGLETS.map(function(o){return '<button type="button" role="tab" class="lrn-tb" id="lrn-tb-'+o[0]+'" data-lrn-onglet="'+o[0]+'" aria-controls="lrn-t-'+o[0]+'" aria-label="'+o[1]+'">'
        +lrnIco(o[3],'lrn-tb-i')+'<span class="lg">'+o[1]+'</span><span class="ct" aria-hidden="true">'+o[2]+'</span></button>'}).join('')
    +'</div></div>'
    +'<section class="lrn-tab" id="lrn-t-accueil" role="tabpanel" aria-labelledby="lrn-tb-accueil"></section>'
    +'<section class="lrn-tab" id="lrn-t-biblio" role="tabpanel" aria-labelledby="lrn-tb-biblio" hidden></section>'
    +'<section class="lrn-tab" id="lrn-t-dico" role="tabpanel" aria-labelledby="lrn-tb-dico" hidden>'
      +'<div class="lrn-sec-h"><span class="lrn-tu" style="--c:#8E8E93">'+lrnIco('lexique')+'</span><div><h2>Le dictionnaire du trader</h2><p id="lrn-dico-p"></p></div></div>'
      +'<div class="dc2-bar"><div class="dc2-cats" id="dc2-cats" role="group" aria-label="Catégories"></div><div class="dc2-az" id="dc2-az" role="group" aria-label="Index de A à Z"></div></div>'
      +'<section class="dc2-liste" id="dc2-liste" aria-label="Les termes"></section>'
    +'</section>'
    +'<section class="lrn-tab" id="lrn-t-ent" role="tabpanel" aria-labelledby="lrn-tb-ent" hidden>'
      +'<div class="lrn-sec-h"><span class="lrn-tu" style="--c:#8E8E93">'+lrnIco('cartes')+'</span><div><h2>Réviser</h2><p>Un peu chaque jour : une carte sue revient de plus en plus tard, une carte ratée revient vite. Les quiz corrigent et expliquent chaque réponse.</p></div></div>'
      +'<div class="lrn-ks" id="lrn-ks" data-carre></div>'
      +'<div class="dc2-coin-g"><div class="dc2-plq" id="dc2-coin-mc"></div><div class="dc2-plq" id="dc2-coin-qz"></div></div>'
      +'<div class="dc2-plq lrn-qzp" id="lrn-qz"></div>'
    +'</section>'
  +'</div>'
  +'<div class="lrn-page" id="lrn-page" hidden></div>'
  +'<div class="lrn-sr" id="lrn-vif" aria-live="polite"></div>';
  var q=h.querySelector('#lrn-q');
  q.addEventListener('input',lrnQSaisie);
  q.addEventListener('keydown',lrnQTouche);
  q.addEventListener('focus',function(){if(q.value.trim())lrnResMaj()});
  q.addEventListener('blur',function(){setTimeout(function(){if(document.activeElement!==q)lrnResFermer()},140)});
  h.addEventListener('click',lrnClic);
  h.addEventListener('keydown',lrnTouche);
}

/* Le pupitre : le nombre de leçons et ta progression. */
function lrnHautMaj(){
  var s=document.getElementById('lrn-sur');if(!s)return;
  var L=LRN_LECONS,nL=L.length,nA=lrnAnnonces().length,nT=DICO_TERMES.length,lues=lrnLues(L),a=lrnD();
  s.textContent='Learning · '+nL+' leçons · '+nT+' termes'+(nA?' · '+nA+' annonces':'');
  var pcf=LRN_PARCOURS.filter(function(p){var v=lrnPcAvance(p);return v.n&&v.lues>=v.n}).length,se=dicoSerieVue(),ap=dicoAppris();
  var an=typeof apAnneau==='function'?apAnneau(nL?lues/nL:0,{t:'neu',ep:10,w:104,cls:'lrn-an',c:'<b>'+lues+'<small>/'+nL+'</small></b><em>leçons lues</em>',lib:lues+' leçons lues sur '+nL})
    :'<span class="lrn-an"><b>'+lues+'<small>/'+nL+'</small></b></span>';
  var ligne=function(ic,lab,val){return '<li><span class="lrn-pg-i">'+lrnIco(ic)+'</span><span>'+lab+'</span><b>'+val+'</b></li>'};
  var p=document.getElementById('lrn-prog');
  if(p)p.innerHTML='<div class="lrn-pg"><div class="lrn-pg-a">'+an+'</div><ul class="lrn-pg-l">'
    +ligne('plan','Parcours finis',pcf+'<small>/'+LRN_PARCOURS.length+'</small>')
    +ligne('lexique','Termes appris',ap+'<small>/'+nT+'</small>')
    +ligne('flamme','Série',se+'<small> '+(se>1?'jours':'jour')+'</small>')
    +'</ul></div>';
  var dp=document.getElementById('lrn-dico-p');if(dp)dp.textContent=nT+' termes des prop firms, des futures et du marché, expliqués simplement, avec des exemples chiffrés. La recherche, en haut, les retrouve.';
  if(LRN.onglet==='ent'&&!LRN.page)lrnKsMaj();
  if(LRN.onglet==='accueil'&&!LRN.page){var r=document.getElementById('lrn-rev');if(r)r.outerHTML=lrnReviserHTML()}
}
function lrnTabsMaj(){
  LRN_ONGLETS.forEach(function(o){var b=document.getElementById('lrn-tb-'+o[0]),p=document.getElementById('lrn-t-'+o[0]),on=LRN.onglet===o[0];
    if(b){b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;b.classList.toggle('on',on)}
    if(p)p.hidden=!on});
  var q=document.getElementById('lrn-q');
  if(q){q.placeholder=LRN.onglet==='dico'?'Chercher un terme : VWAP, FOMC…':'Chercher : drawdown, CPI, VWAP…';
    q.setAttribute('aria-label',LRN.onglet==='dico'?'Chercher un terme du dictionnaire':'Chercher dans Learning')}
}
function lrnOngletRendre(){
  var k=LRN.onglet;
  if(k==='accueil'){var a=document.getElementById('lrn-t-accueil');if(a)a.innerHTML=lrnAccueilHTML()}
  else if(k==='biblio'){var b=document.getElementById('lrn-t-biblio');if(b)b.innerHTML=lrnBiblioHTML()}
  else if(k==='dico'){DICO.q=LRN.q;dicoNavMaj();dicoListeMaj()}
  else if(k==='ent'){lrnKsMaj();dicoMcMaj();dicoQzMaj();lrnQzMaj()}
}
function lrnOnglet(k,o){
  o=o||{};if(LRN_ONGLETS.every(function(x){return x[0]!==k}))return;
  var avant=LRN.onglet;
  if(avant!==k){LRN.pos[avant]=window.scrollY;
    // La recherche ne suit pas d'un onglet à l'autre : elle cherche ce qu'on regarde.
    if(LRN.q&&(avant==='dico'||k==='dico')){LRN.q='';DICO.q='';var q=document.getElementById('lrn-q');if(q)q.value='';lrnResFermer()}}
  LRN.onglet=k;lrnTabsMaj();lrnOngletRendre();
  var p=document.getElementById('lrn-t-'+k);
  if(p&&!dicoCalme()){p.classList.remove('lrn-change');void p.offsetWidth;p.classList.add('lrn-change')}
  if(o.focus){var b=document.getElementById('lrn-tb-'+k);if(b)b.focus({preventScroll:true})}
  if(o.haut){var bar=document.getElementById('lrn-bar');if(bar){var y=bar.getBoundingClientRect().top+window.scrollY-lrnHautBarre()-8;if(window.scrollY>y)window.scrollTo({top:Math.max(0,y)})}}
}
/* La hauteur de la barre du haut et de sa bande défilante (ce qui recouvre le haut de la page). */
function lrnHautBarre(){var cs=getComputedStyle(document.documentElement);return (parseFloat(cs.getPropertyValue('--bar-h'))||64)+(parseFloat(cs.getPropertyValue('--v2-tick'))||0)}

/* ── Les petites pièces ── */
function lrnNivHTML(n){if(!n)return '';return '<span class="lrn-niv" data-n="'+n+'" aria-label="Niveau : '+LRN_NIV[n]+'"><i></i><i></i><i></i><span>'+LRN_NIV[n]+'</span></span>'}
function lrnTuile(r,ic,cls){r=typeof r==='string'?lrnRayon(r):r;return '<span class="lrn-tu'+(cls?' '+cls:'')+'" style="'+lrnStyle(r)+'">'+lrnIco(ic||r.ic)+'</span>'}
function lrnEtatHTML(id){
  var e=lrnEtat(id);
  if(e==='lue')return '<span class="lrn-et lue">'+lrnRond(true)+'Lue</span>';
  if(e==='cours')return '<span class="lrn-et cours">'+lrnIco('lire')+'Commencée</span>';
  return '';
}
/* Le rond plein des Rappels d'Apple : vert et coche blanche quand c'est fait. */
function lrnRond(ok){return '<span class="lrn-rd'+(ok?' ok':'')+'" aria-hidden="true">'+(ok?lrnIco('coche'):'')+'</span>'}
function lrnSignetBtn(id,cls){
  var on=lrnEstSignet(id),l=lrnLecon(id),lab=on?'Retirer des signets':'Garder en signet';
  return '<button type="button" class="lrn-sig'+(cls?' '+cls:'')+'" data-lrn-signet="'+id+'" aria-pressed="'+on+'" data-tip="'+lab+'"'+(cls==='lg'?'':' aria-label="'+dicoE(lab+' : '+(l?l.t:''))+'"')+'>'
    +lrnIco(on?'signetp':'signet')+(cls==='lg'?'<span>'+(on?'En signet':'Garder en signet')+'</span>':'')+'</button>';
}
/* La carte d'une leçon (la bibliothèque, l'accueil, un rayon). */
function lrnCarteHTML(l,i,o){
  o=o||{};var r=lrnRayon(l.r);
  var meta=l.ann?'<span class="ap-badge lrn-imp" data-a="'+l.ann.amp+'">'+LRN_ANN_AMP[l.ann.amp]+'</span>':lrnNivHTML(l.n);
  return '<article class="lrn-c'+(o.cls?' '+o.cls:'')+'" style="'+lrnStyle(r)+';--i:'+Math.min(i||0,24)+'" data-lecon="'+l.i+'">'
    +'<button type="button" class="lrn-c-o" data-lrn-ouvrir="'+l.i+'"'+(o.par?' data-lrn-par="'+o.par+'"':'')+' aria-label="'+dicoE((l.ann?'L’annonce : ':'La leçon : ')+l.t+(lrnEtat(l.i)==='lue'?' (lue)':''))+'">'
      +'<span class="lrn-c-h">'+lrnTuile(r,l.ann?'calendrier':null)+'<span class="lrn-c-m">'+meta+'<span class="lrn-c-d">'+lrnIco('horloge')+lrnMinutes(l)+' min</span></span></span>'
      +'<b class="lrn-c-t">'+dicoMarque(l.t,o.q||'')+'</b>'
      +'<span class="lrn-c-s">'+dicoT(lrnTexte(l.s))+'</span>'
      +'<span class="lrn-c-f">'+(o.rang?'<span class="lrn-c-r">'+o.rang+'</span>':'<span class="lrn-c-ry">'+dicoE(r.n)+'</span>')+lrnEtatHTML(l.i)+'</span>'
    +'</button>'+(l.ann?'':lrnSignetBtn(l.i))+'</article>';
}
function lrnPcCarteHTML(p,i,grand){
  var v=lrnPcAvance(p),r=lrnRayon(p.r),fini=v.n&&v.lues>=v.n,min=lrnPcMinutes(p);
  var an=typeof apAnneau==='function'?apAnneau(v.n?v.lues/v.n:0,{t:fini?'pos':'neu',ep:12,w:grand?66:54,cls:'lrn-pc-an',c:'<b>'+v.lues+'<small>/'+v.n+'</small></b>',lib:v.lues+' leçons lues sur '+v.n})
    :'<span class="lrn-pc-an"><b>'+v.lues+'/'+v.n+'</b></span>';
  var cta=fini?'Revoir le parcours':v.lues?'Continuer':'Commencer';
  return '<article class="lrn-pcc'+(grand?' grand':'')+(fini?' fini':'')+'" style="'+lrnStyle(r)+';--i:'+(i||0)+'">'
    +'<button type="button" class="lrn-pcc-o" data-lrn-parcours="'+p.i+'" aria-label="'+dicoE('Le parcours : '+p.t+' · '+v.lues+' leçons lues sur '+v.n)+'">'
      +'<span class="lrn-pcc-h">'+lrnTuile(r,'plan')+'<span class="lrn-pcc-k">Parcours · '+v.n+' leçons · '+min+' min</span>'+an+'</span>'
      +'<b class="lrn-pcc-t">'+dicoT(p.t)+'</b>'
      +'<span class="lrn-pcc-p">'+dicoT(p.p)+'</span>'
      +'<span class="lrn-pcc-f">'+(fini?'<span class="lrn-et lue">'+lrnRond(true)+'Terminé</span>':'<span class="lrn-pcc-cta">'+cta+lrnIco('droite')+'</span>')+'</span>'
    +'</button></article>';
}
function lrnSecHTML(id,titre,sous,corps,o){
  o=o||{};
  return '<section class="lrn-sec'+(o.cls?' '+o.cls:'')+'"'+(id?' id="'+id+'"':'')+' aria-labelledby="'+(id||'x')+'-t">'
    +'<div class="lrn-sec-t">'+(o.tuile||'')+'<div><h2 id="'+(id||'x')+'-t">'+titre+'</h2>'+(sous?'<p>'+sous+'</p>':'')+'</div>'+(o.droite||'')+'</div>'+corps+'</section>';
}

/* ══════ L'accueil ══════ */
function lrnAccueilHTML(){
  var a=lrnD(),h='';
  // Reprendre (ou commencer)
  var der=a.der&&lrnLecon(a.der.id),enc=lrnPcEnCours(),deb=lrnParcoursDe('debuter');
  if(der&&lrnEtat(der.i)!=='lue'){
    var pc=enc&&enc.p.l.indexOf(der.i)>=0?enc.p:null;
    h+=lrnRepHTML(der,'Reprendre ta lecture',pc?'Parcours « '+pc.t+' » · leçon '+(pc.l.indexOf(der.i)+1)+' sur '+pc.l.length:lrnRayon(der.r).n,pc?pc.i:null,'Reprendre');
  }else if(enc&&enc.v.suite){
    h+=lrnRepHTML(enc.v.suite,'Continuer ton parcours','« '+enc.p.t+' » · '+enc.v.lues+' leçons lues sur '+enc.v.n,enc.p.i,'Lire la suite');
  }else if(!lrnLues(LRN_LECONS)&&deb){
    var d0=lrnLecon(deb.l[0]);if(d0)h+=lrnRepHTML(d0,'Commence ici','Le parcours « '+deb.t+' » · '+deb.l.length+' leçons · '+lrnPcMinutes(deb)+' min',deb.i,'Commencer');
  }else{
    var j=lrnDuJour();if(j)h+=lrnRepHTML(j,'La leçon du jour',lrnRayon(j.r).n,null,lrnEtat(j.i)==='lue'?'La relire':'La lire');
  }
  // Les parcours
  h+=lrnSecHTML('lrn-a-pc','Les parcours','Des leçons dans un ordre pensé, du premier pas au plus fin. Ta progression se garde toute seule.',
    '<div class="lrn-pcs">'+LRN_PARCOURS.map(function(p,i){return lrnPcCarteHTML(p,i)}).join('')+'</div>');
  // Aujourd'hui : la leçon du jour et le terme du jour
  var lj=lrnDuJour(),tj=dicoDuJour();
  h+=lrnSecHTML('lrn-a-auj','Aujourd’hui',dicoJourLib(dicoAuj()).replace(/^./,function(c){return c.toUpperCase()}),
    '<div class="lrn-auj">'+(lj?'<div class="lrn-auj-c lrn-auj-l" style="'+lrnStyle(lj.r)+'"><span class="lrn-auj-k">'+lrnIco('livre')+'La leçon du jour</span>'
        +'<span class="lrn-auj-m">'+lrnTuile(lj.r)+'<span>'+dicoE(lrnRayon(lj.r).n)+'</span>'+lrnNivHTML(lj.n)+'</span>'
        +'<b>'+dicoT(lj.t)+'</b><p>'+dicoT(lrnTexte(lj.s))+'</p>'
        +'<button type="button" class="dc2-btn clair" data-lrn-ouvrir="'+lj.i+'">'+(lrnEtat(lj.i)==='lue'?'La relire':'La lire')+' · '+lrnMinutes(lj)+' min'+lrnIco('fleche')+'</button></div>':'')
      +'<div class="lrn-auj-c lrn-auj-t" style="'+dicoStyle(tj)+'"><span class="lrn-auj-k">'+lrnIco('lexique')+'Le terme du jour</span>'
        +dicoCatLib(dicoCat(tj.c))+'<b>'+dicoT(tj.t)+'</b>'+(tj.en?'<em>'+dicoT(tj.en)+'</em>':'')+'<p>'+dicoT(tj.d)+'</p>'
        +'<div class="lrn-auj-b"><button type="button" class="dc2-btn clair" data-ouvrir="'+tj.i+'">Lire la fiche'+lrnIco('fleche')+'</button>'+dicoFavBtn(tj.i,dicoEstFav(tj.i))+'</div></div>'
    +'</div>');
  // Les rayons
  h+=lrnSecHTML('lrn-a-ray','Les rayons','Toute la bibliothèque, rangée par thème.',
    '<div class="lrn-rays">'+LRN_RAYONS.map(function(r,i){
      var L=r.k==='firmes'?lrnFirmes():lrnDuRayon(r.k),n=L.length,lues=r.k==='firmes'?0:lrnLues(L);
      var sous=r.k==='firmes'?n+' prop firms':r.k==='annonces'?n+' annonces':n+(n>1?' leçons':' leçon');
      return '<button type="button" class="lrn-ray-b" style="'+lrnStyle(r)+';--i:'+i+'" data-lrn-rayon="'+r.k+'" aria-label="'+dicoE(r.n+' · '+sous+(lues?' · '+lues+' lues':''))+'">'
        +lrnTuile(r)+'<span class="lrn-ray-t"><b>'+dicoE(r.n)+'</b><small>'+sous+(lues&&r.k!=='annonces'?' · '+lues+' lue'+(lues>1?'s':''):'')+'</small>'
        +(r.auto?'':'<span class="lrn-ray-p">'+dicoPiste(n?lues/n:0)+'</span>')+'</span>'+lrnIco('droite','lrn-chev')+'</button>'}).join('')+'</div>');
  // Réviser
  h+=lrnReviserHTML();
  return h;
}
function lrnRepHTML(l,k,sous,par,cta){
  var r=lrnRayon(l.r);
  return '<section class="lrn-rep" style="'+lrnStyle(r)+'" aria-labelledby="lrn-rep-t">'
    +'<div class="lrn-rep-g"><span class="lrn-rep-k">'+lrnIco(k==='Commence ici'?'drapeau':k==='La leçon du jour'?'livre':'lire')+dicoE(k)+'</span>'
      +'<b class="lrn-rep-t" id="lrn-rep-t">'+dicoT(l.t)+'</b>'
      +'<p class="lrn-rep-s">'+dicoT(lrnTexte(l.s))+'</p>'
      +'<span class="lrn-rep-m">'+lrnTuile(r)+'<span>'+dicoE(sous)+'</span>'+lrnNivHTML(l.n)+'<span class="lrn-c-d">'+lrnIco('horloge')+lrnMinutes(l)+' min</span></span></div>'
    +'<div class="lrn-rep-a"><button type="button" class="lrn-or" data-lrn-ouvrir="'+l.i+'"'+(par?' data-lrn-par="'+par+'"':'')+'>'+lrnIco('lire')+dicoE(cta)+'</button>'
      +(par?'<button type="button" class="dc2-btn" data-lrn-parcours="'+par+'">'+lrnIco('plan')+'Voir le parcours</button>':'')+'</div>'
  +'</section>';
}
function lrnReviserHTML(){
  var dus=dicoDus('tous').length,lq=lrnD().lquiz,qz=dicoD().quiz;
  return '<section class="lrn-sec" id="lrn-rev" aria-labelledby="lrn-rev-t"><div class="lrn-sec-t"><div><h2 id="lrn-rev-t">Réviser</h2><p>Deux minutes par jour suffisent : les cartes reviennent au bon moment.</p></div></div>'
    +'<div class="lrn-revs">'
      +'<button type="button" class="lrn-rv" data-lrn-ent="dc2-coin-mc">'+lrnTuile({c:'#8E8E93'},'cartes')+'<span><b>Cartes mémoire</b><small>'+(dus?dicoPlur(dus,'carte à revoir','cartes à revoir')+' aujourd’hui':'Rien d’urgent · découvre de nouveaux termes')+'</small></span>'+lrnIco('droite','lrn-chev')+'</button>'
      +'<button type="button" class="lrn-rv" data-lrn-ent="dc2-coin-qz">'+lrnTuile({c:'#8E8E93'},'quiz')+'<span><b>Le quiz du lexique</b><small>'+(qz.faits?'Record '+(qz.meilleur||0)+'/10 · '+dicoPlur(qz.faits,'quiz fait','quiz faits'):'Dix questions, chacune expliquée')+'</small></span>'+lrnIco('droite','lrn-chev')+'</button>'
      +'<button type="button" class="lrn-rv" data-lrn-ent="lrn-qz">'+lrnTuile({c:'#8E8E93'},'livre')+'<span><b>Le quiz des leçons</b><small>'+(lq.faits?'Record '+(lq.meilleur||0)+'/10 · '+dicoPlur(lq.faits,'quiz fait','quiz faits'):'Dix questions tirées de tes lectures')+'</small></span>'+lrnIco('droite','lrn-chev')+'</button>'
    +'</div></section>';
}

/* ══════ La bibliothèque ══════ */
function lrnFirmes(){try{return typeof cpfFirmes==='function'?cpfFirmes():[]}catch(e){return []}}
function lrnBiblioHTML(){
  var sig=lrnD().signets.filter(lrnLecon);
  var chips='<div class="dc2-cats lrn-chips" id="lrn-chips" role="group" aria-label="Les rayons">'
    +'<button type="button" class="lrn-chip" data-lrn-ray="tous" aria-pressed="'+(LRN.ray==='tous')+'">'+lrnIco('tous')+'<span>Tous les rayons</span></button>'
    +LRN_RAYONS.map(function(r){var n=r.k==='firmes'?lrnFirmes().length:lrnDuRayon(r.k).length;
      return '<button type="button" class="lrn-chip" data-lrn-ray="'+r.k+'" aria-pressed="'+(LRN.ray===r.k)+'" style="'+lrnStyle(r)+'"><span class="dc2-pt"></span><span>'+dicoE(r.n)+'</span><b>'+n+'</b></button>'}).join('')
    +'<button type="button" class="lrn-chip" data-lrn-ray="_sig" aria-pressed="'+(LRN.ray==='_sig')+'">'+lrnIco('signet')+'<span>Signets</span><b>'+sig.length+'</b></button></div>';
  var seg='<div class="lrn-seg" role="radiogroup" aria-label="Le niveau">'+['Tous niveaux','Débutant','Intermédiaire','Avancé'].map(function(n,i){
    return '<button type="button" role="radio" class="lrn-sg" data-lrn-niv="'+i+'" aria-checked="'+(LRN.niv===i)+'" tabindex="'+(LRN.niv===i?0:-1)+'">'+n+'</button>'}).join('')+'</div>';
  var h='<div class="lrn-filtres">'+chips+seg+'</div>';
  var rays=LRN.ray==='tous'?LRN_RAYONS:LRN.ray==='_sig'?[]:[lrnRayon(LRN.ray)],tout=LRN.ray!=='tous';
  if(LRN.ray==='_sig'){
    var Ls=sig.map(lrnLecon).filter(function(l){return !LRN.niv||l.n===LRN.niv});
    h+=Ls.length?lrnSecHTML('lrn-ry-sig','Tes signets',dicoPlur(Ls.length,'leçon gardée','leçons gardées')+' pour plus tard.','<div class="lrn-grille">'+Ls.map(function(l,i){return lrnCarteHTML(l,i)}).join('')+'</div>',{tuile:lrnTuile({c:'#8E8E93'},'signet')})
      :'<div class="dc2-vide">'+lrnIco('signet')+'<b>Aucun signet pour l’instant</b><span>Touche le signet d’une leçon pour la garder ici.</span></div>';
    return h;
  }
  var vide=true;
  rays.forEach(function(r){
    var corps='';
    if(r.k==='firmes'){
      if(LRN.niv)return;
      var F=lrnFirmes();if(!F.length)return;vide=false;
      var M={futures:[],forex:[],crypto:[]};F.forEach(function(f){var m=typeof cpfMarcheDe==='function'?cpfMarcheDe(f):'futures';(M[m]||M.futures).push(f)});
      var aff=tout?F.length:12,k=0;
      corps=['futures','forex','crypto'].map(function(m){var L=M[m];if(!L.length||k>=aff)return '';
        var nom={futures:'Futures',forex:'Forex et CFD',crypto:'Crypto'}[m];
        return '<div class="lrn-fm"><h3>'+nom+'<small>'+L.length+'</small></h3><div class="lrn-fms">'+L.filter(function(){return k++<aff}).map(lrnFirmeHTML).join('')+'</div></div>'}).join('');
      if(!tout&&F.length>aff)corps+=lrnVoirTout(r,F.length);
    }else if(r.k==='annonces'){
      if(LRN.niv)return;
      var A=lrnAnnonces();if(!A.length)return;vide=false;
      var fam={};A.forEach(function(l){(fam[l.ann.fam]=fam[l.ann.fam]||[]).push(l)});
      var ordre=['inflation','emploi','croissance','fed','taux','immobilier','petrole','budget'].filter(function(f){return fam[f]}),max=tout?999:3;
      if(!tout)ordre=ordre.slice(0,4);
      corps='<div class="lrn-anns">'+ordre.map(function(f){
        var L=fam[f].slice().sort(function(a,b){return ['forte','moyenne','faible'].indexOf(a.ann.amp)-['forte','moyenne','faible'].indexOf(b.ann.amp)}).slice(0,max);
        return '<div class="lrn-ann-g"><h3>'+dicoE(LRN_ANN_FAM[f]||f)+'<small>'+fam[f].length+'</small></h3><div class="ap-gr-b lrn-ann-l">'+L.map(lrnAnnLigneHTML).join('')+'</div></div>'}).join('')+'</div>';
      if(!tout)corps+=lrnVoirTout(r,A.length);
    }else{
      var L=lrnDuRayon(r.k).filter(function(l){return !LRN.niv||l.n===LRN.niv});if(!L.length)return;vide=false;
      corps='<div class="lrn-grille">'+L.map(function(l,i){return lrnCarteHTML(l,i)}).join('')+'</div>';
    }
    var Lr=r.auto?[]:lrnDuRayon(r.k),lues=lrnLues(Lr);
    var droite=r.auto?'':'<span class="lrn-sec-pg"><span>'+lues+' / '+Lr.length+' lues</span>'+dicoPiste(Lr.length?lues/Lr.length:0)+'</span>';
    h+=lrnSecHTML('lrn-ry-'+r.k,dicoE(r.n),dicoT(r.p),corps,{tuile:lrnTuile(r),droite:droite,cls:'lrn-ry'});
  });
  if(vide)h+='<div class="dc2-vide">'+lrnIco('livre')+'<b>Aucune leçon de ce niveau ici</b><span>Choisis « Tous niveaux » ou un autre rayon.</span></div>';
  return h;
}
function lrnVoirTout(r,n){return '<div class="dc2-plus"><button type="button" class="dc2-btn clair" data-lrn-ray="'+r.k+'">Voir '+(r.k==='firmes'?'les '+n+' prop firms':'les '+n+' annonces')+lrnIco('fleche')+'</button></div>'}
function lrnAnnLigneHTML(l){
  var x=l.ann;
  return '<button type="button" class="ap-li lrn-ann" data-lrn-ouvrir="'+l.i+'" aria-label="'+dicoE('L’annonce : '+x.n+' · '+LRN_ANN_AMP[x.amp])+'">'
    +'<span class="lrn-ann-d" data-a="'+x.amp+'" aria-hidden="true"><i></i><i></i><i></i></span>'
    +'<span class="ap-li-t"><b>'+dicoT(x.n)+'</b><em>'+dicoT(dicoPhrase1(x.quoi))+'</em></span>'
    +lrnVerdictsHTML(x,true)+lrnIco('droite','ap-li-ch lrn-chev')+'</button>';
}
/* Le sens habituel pour le Nasdaq d'un chiffre au-dessus et en dessous des attentes (MT_NX_V du Mode Trading). */
function lrnVerdict(v){var V=typeof MT_NX_V==='object'&&MT_NX_V[v];return V?{n:V.n,c:V.c,cls:V.cls,g:V.g}:{n:'Neutre',c:'Neutre',cls:'neu',g:'<circle cx="6" cy="6" r="3.4"/>'}}
function lrnVerdictPil(v,court){var V=lrnVerdict(v);return '<span class="ap-badge lrn-vd '+V.cls+'"><svg viewBox="0 0 12 12" aria-hidden="true">'+V.g+'</svg>'+dicoE(court?V.c:V.n)+'</span>'}
function lrnVerdictsHTML(x,court){
  if(x.haut===x.bas)return '<span class="lrn-vds">'+lrnVerdictPil(x.haut,court)+'</span>';
  return '<span class="lrn-vds"><span class="lrn-vds-k">Plus fort que prévu</span>'+lrnVerdictPil(x.haut,court)+'</span>';
}
function lrnFirmeHTML(f){
  var nb=((f.evals||[]).length+(f.finances||[]).length),note=typeof cpfNoteFirme==='function'?cpfNoteFirme(f):null;
  var logo=typeof cpfLogo==='function'?cpfLogo(f,'lrn-f-lg'):'<span class="cpf-logo lrn-f-lg"><b>'+dicoE(String(f.nom||'?').slice(0,2).toUpperCase())+'</b></span>';
  return '<button type="button" class="lrn-f" data-lrn-firme="'+dicoE(f.id)+'" aria-label="'+dicoE('Le guide de '+f.nom+' dans le comparateur')+'">'+logo
    +'<span class="lrn-f-t"><b>'+dicoE(f.nom)+'</b><small>'+(typeof cpfMarcheNom==='function'?dicoE(cpfMarcheNom(f)):'')+(nb?' · '+dicoPlur(nb,'formule'):'')+(note!=null?' · '+String(note).replace('.',',')+'/10':'')+'</small></span>'
    +lrnIco('droite','lrn-chev')+'</button>';
}

/* ══════ Les pages : une leçon, un parcours, une annonce ══════ */
function lrnOuvrir(id,o){
  o=o||{};var l=lrnLecon(id);if(!l)return;
  // Ce qui a ouvert la page, gardé tant qu'on passe d'une page à l'autre : Échap y ramène à la fin.
  if(!LRN.page){LRN.pos[LRN.onglet]=window.scrollY;LRN.retour=o.depuis||document.activeElement}
  if(typeof currentView!=='undefined'&&currentView!=='learning'){LRN._garde=1;try{switchView('learning')}finally{LRN._garde=0}}
  lrnResFermer();
  var par=o.par&&lrnParcoursDe(o.par)&&lrnParcoursDe(o.par).l.indexOf(id)>=0?o.par:null;
  LRN.page={t:'lecon',id:id,par:par,dePc:!!o.dePc};LRN.lq=null;LRN.ouvertA=Date.now();
  lrnVoir(id);
  lrnRendre();
}
function lrnParcoursOuvrir(id,o){
  o=o||{};var p=lrnParcoursDe(id);if(!p)return;
  if(!LRN.page){LRN.pos[LRN.onglet]=window.scrollY;LRN.retour=o.depuis||document.activeElement}
  if(typeof currentView!=='undefined'&&currentView!=='learning'){LRN._garde=1;try{switchView('learning')}finally{LRN._garde=0}}
  lrnResFermer();
  LRN.page={t:'parcours',id:id};lrnRendre();
}
function lrnFermerPage(){
  if(!LRN.page)return;
  var pg=LRN.page,pos=LRN.pos[LRN.onglet]||0,ret=LRN.retour;
  // Une leçon ouverte depuis son parcours y revient.
  if(pg.t==='lecon'&&pg.par&&pg.dePc){LRN.page={t:'parcours',id:pg.par};LRN._cible=pg.id;lrnRendre();return}
  LRN.page=null;LRN.lq=null;lrnRendre();
  window.scrollTo(0,pos);
  var cible=ret&&document.contains(ret)?ret:document.querySelector('#lrn-maison [data-lrn-ouvrir="'+pg.id+'"],#lrn-maison [data-lrn-parcours="'+pg.id+'"]');
  if(cible&&cible.focus)cible.focus({preventScroll:true});
}
function lrnPageRendre(){
  var pg=document.getElementById('lrn-page'),P=LRN.page;if(!pg||!P)return;
  if(P.t==='parcours'){var p=lrnParcoursDe(P.id);if(!p){LRN.page=null;lrnRendre();return}pg.innerHTML=lrnParcoursHTML(p)}
  else{var l=lrnLecon(P.id);if(!l){LRN.page=null;lrnRendre();return}pg.innerHTML=lrnLireHTML(l,P)}
  if(!dicoCalme()){pg.classList.remove('lrn-entre');void pg.offsetWidth;pg.classList.add('lrn-entre')}
  window.scrollTo(0,0);
  // Le focus : le titre de la page, ou (au retour d'une leçon dans son parcours) l'étape qu'on vient de quitter.
  var c=LRN._cible?pg.querySelector('[data-lrn-ouvrir="'+LRN._cible+'"]'):null,f=c||pg.querySelector('h1');LRN._cible=null;
  if(c)c.scrollIntoView({block:'center'});
  if(f)setTimeout(function(){if(document.contains(f))f.focus({preventScroll:true})},30);
  lrnObsStop();
  if(P.t==='lecon')lrnObsDemarrer();
  lrnProgMaj();
}
/* Les voisines d'une leçon : son parcours, sinon son rayon. */
function lrnVoisines(l,par){
  var L=par?lrnPcLecons(lrnParcoursDe(par)):lrnDuRayon(l.r),i=L.map(function(x){return x.i}).indexOf(l.i);
  return {L:L,i:i,prec:i>0?L[i-1]:null,suiv:i>=0&&i<L.length-1?L[i+1]:null};
}
function lrnBarreHTML(retour,titre,o){
  o=o||{};
  return '<div class="lrn-lb" id="lrn-lb"><div class="lrn-lb-in">'
    +'<button type="button" class="lrn-ret" data-lrn="retour">'+lrnIco('retour')+'<span>'+dicoE(retour)+'</span></button>'
    +'<span class="lrn-lb-t">'+titre+'</span>'
    +(o.droite||'')
    +'</div>'+(o.prog?'<span class="lrn-lb-pr" aria-hidden="true"><i id="lrn-lb-pr"></i></span>':'')+'</div>';
}
function lrnLireHTML(l,P){
  var r=lrnRayon(l.r),par=P.par&&lrnParcoursDe(P.par),V=lrnVoisines(l,P.par),a=lrnD(),x=a.lecons[l.i]||{};
  var ret=P.dePc&&par?'Le parcours':'Learning';
  var droite='<span class="lrn-lb-d">'+(l.ann?'':lrnSignetBtn(l.i))
    +'<button type="button" class="lrn-rond" data-lrn-pas="-1" aria-label="'+(V.prec?dicoE('Leçon précédente : '+V.prec.t):'Pas de leçon avant')+'"'+(V.prec?' data-tip="'+dicoE(V.prec.t)+'"':' disabled')+'>'+lrnIco('gauche')+'</button>'
    +'<button type="button" class="lrn-rond" data-lrn-pas="1" aria-label="'+(V.suiv?dicoE('Leçon suivante : '+V.suiv.t):'Pas de leçon après')+'"'+(V.suiv?' data-tip="'+dicoE(V.suiv.t)+'"':' disabled')+'>'+lrnIco('droite')+'</button></span>';
  var h=lrnBarreHTML(ret,'<span class="lrn-lb-ry">'+lrnTuile(r)+'<span>'+dicoE(par?par.t:r.n)+'</span></span>'+(V.L.length>1?'<span class="lrn-lb-n">'+(V.i+1)+' / '+V.L.length+'</span>':''),{droite:droite,prog:true});
  var meta='<div class="lrn-art-m">'+lrnTuile(r)+'<span class="lrn-art-ry">'+dicoE(r.n)+'</span>'
    +(l.ann?'<span class="ap-badge lrn-imp" data-a="'+l.ann.amp+'">'+LRN_ANN_AMP[l.ann.amp]+'</span><span class="ap-badge">'+dicoE(LRN_ANN_FAM[l.ann.fam]||'')+'</span>':lrnNivHTML(l.n))
    +'<span class="lrn-c-d">'+lrnIco('horloge')+lrnMinutes(l)+' min de lecture</span><span id="lrn-art-et">'+lrnEtatHTML(l.i)+'</span></div>';
  var pcs=par?'<div class="lrn-art-pc" aria-label="'+dicoE('Leçon '+(V.i+1)+' sur '+V.L.length+' du parcours '+par.t)+'">'+V.L.map(function(y,k){
      return '<button type="button" class="lrn-art-pcs'+(k===V.i?' cur':'')+(lrnEtat(y.i)==='lue'?' lue':'')+'" data-lrn-ouvrir="'+y.i+'" data-lrn-par="'+par.i+'"'+(P.dePc?' data-lrn-depc="1"':'')+' data-tip="'+dicoE((k+1)+'. '+y.t)+'" aria-label="'+dicoE('Leçon '+(k+1)+' : '+y.t)+'"'+(k===V.i?' aria-current="step"':'')+'><i></i></button>'}).join('')+'</div>':'';
  h+='<article class="lrn-art" style="'+lrnStyle(r)+'" aria-labelledby="lrn-art-t"><header class="lrn-art-h">'+meta
    +'<h1 id="lrn-art-t" tabindex="-1">'+dicoT(l.t)+'</h1><p class="lrn-art-s">'+lrnInline(l.ann?l.ann.quoi:l.s)+'</p>'+pcs+'</header>';
  var corps=l.ann?lrnAnnCorps(l):lrnCorps(l);
  var toc=corps.toc.length>=3?'<nav class="lrn-toc" aria-label="Dans cette leçon"><b>Dans cette leçon</b><ol>'+corps.toc.map(function(t){return '<li><a href="#'+t.id+'" data-lrn-toc="'+t.id+'">'+t.h+'</a></li>'}).join('')+'</ol></nav>':'';
  h+='<div class="lrn-art-g'+(toc?' a-toc':'')+'">'+toc+'<div class="lrn-art-b" id="lrn-art-b">'+corps.html;
  // À retenir
  if((l.a||[]).length)h+='<section class="lrn-ar" aria-labelledby="lrn-ar-t"><h2 id="lrn-ar-t">'+lrnIco('savoir')+'À retenir</h2><ul>'+l.a.map(function(t){return '<li>'+lrnInline(t)+'</li>'}).join('')+'</ul></section>';
  // Le quiz
  if((l.q||[]).length)h+=lrnQuizLeconHTML(l);
  // Dans Minotor
  var M=(l.m||[]).map(function(k){var d=LRN_MINOTOR[k],m=DICO_MINOTOR[k];return d?{k:k,n:d[0],s:d[1]}:m?{k:k,n:m[0],s:LRN_MDIT[k]||'La notion y sert'}:null}).filter(Boolean);
  if(M.length)h+='<section class="lrn-dans" aria-labelledby="lrn-dans-t"><h2 id="lrn-dans-t">Dans Minotor</h2><div class="lrn-gos">'+M.map(function(m){
    return '<button type="button" class="lrn-go" data-lrn-go="'+m.k+'">'+lrnTuile({c:'#8E8E93'},LRN_MIC[m.k]||'livre')+'<span><b>'+dicoE(m.n)+'</b><small>'+dicoE(m.s)+'</small></span>'+lrnIco('droite','lrn-chev')+'</button>'}).join('')+'</div></section>';
  // Les termes
  var T=lrnTermesDe(l);
  if(T.length)h+='<section class="lrn-ters" aria-labelledby="lrn-ters-t"><h2 id="lrn-ters-t">Les termes de cette '+(l.ann?'annonce':'leçon')+'</h2><div class="dc2-lies">'+T.map(function(t){
    return '<button type="button" class="dc2-lie" data-ouvrir="'+t.i+'" style="'+dicoStyle(t)+'" data-tip="'+dicoE(dicoPhrase1(t.d))+'"><span class="dc2-pt"></span>'+dicoT(t.t)+'</button>'}).join('')+'</div></section>';
  h+='<div class="lrn-fin" id="lrn-fin" aria-hidden="true"></div>';
  // La suite
  h+='<nav class="lrn-suite" aria-label="La suite">'
    +(V.suiv?'<button type="button" class="lrn-nx" data-lrn-ouvrir="'+V.suiv.i+'"'+(par?' data-lrn-par="'+par.i+'"'+(P.dePc?' data-lrn-depc="1"':''):'')+'><span class="lrn-nx-k">'+(par?'Leçon suivante du parcours':'Dans le même rayon')+'</span><b>'+dicoT(V.suiv.t)+'</b><small>'+dicoT(lrnTexte(V.suiv.s))+'</small><span class="lrn-nx-c">'+lrnIco('fleche')+'</span></button>'
      :par?'<div class="lrn-nx fin">'+lrnRond(lrnPcAvance(par).lues>=par.l.length)+'<b>'+(lrnPcAvance(par).lues>=par.l.length?'Parcours terminé':'Dernière leçon du parcours')+'</b><button type="button" class="dc2-btn" data-lrn-parcours="'+par.i+'">'+lrnIco('plan')+'Voir le parcours</button></div>':'')
    +'<div class="lrn-suite-b">'+(l.ann?'':lrnSignetBtn(l.i,'lg'))+'<button type="button" class="dc2-btn" data-lrn="retour">'+lrnIco('retour')+'Revenir à '+(P.dePc&&par?'son parcours':'Learning')+'</button></div></nav>';
  h+='</div></div></article>';
  return h;
}
/* Les termes du lexique d'une leçon : ceux qu'elle nomme (l.d) et ceux de son texte. */
function lrnTermesDe(l){
  var ids=(l.d||[]).slice();
  if(l.ann)(LRN_ANN_TERMES[l.ann.k]||[]).forEach(function(i){ids.push(i)});
  var s=JSON.stringify(l.b||[]).match(/\[\[([a-z0-9-]+)/g)||[];s.forEach(function(m){ids.push(m.slice(2))});
  var vus={};return ids.filter(function(i){if(vus[i])return false;vus[i]=1;return !!dicoTerme(i)}).map(dicoTerme).slice(0,14);
}
/* Les leçons qui parlent d'un terme (la fiche du lexique les propose : « Dans Learning »). */
var _lrnParTerme=null;
function lrnLeconsDuTerme(id){
  if(!_lrnParTerme){_lrnParTerme={};lrnToutes().forEach(function(l){lrnTermesDe(l).forEach(function(t){(_lrnParTerme[t.i]=_lrnParTerme[t.i]||[]).push(l)})})}
  return _lrnParTerme[id]||[];
}
/* Le corps d'une leçon : ses blocs, puis (pour une stratégie) sa méthode tirée de l'équation. */
function lrnCorps(l){
  var toc=[],n=0,h='';
  (l.b||[]).forEach(function(b){
    var k=b[0];
    if(k==='h'){var id='lrn-s-'+(++n);toc.push({id:id,h:dicoT(lrnTexte(b[1]))});h+='<h2 class="lrn-h" id="'+id+'">'+lrnInline(b[1])+'</h2>'}
    else if(k==='p')h+='<p>'+lrnInline(b[1])+'</p>';
    else if(k==='l')h+='<ul class="lrn-ul">'+(b[1]||[]).map(function(t){return '<li>'+lrnInline(t)+'</li>'}).join('')+'</ul>';
    else if(k==='o')h+='<ol class="lrn-ol">'+(b[1]||[]).map(function(t,i){return '<li><span class="lrn-ol-n" aria-hidden="true">'+(i+1)+'</span><span>'+lrnInline(t)+'</span></li>'}).join('')+'</ol>';
    else if(k==='x')h+=lrnExempleHTML(b[1],b[2],b[3]);
    else if(k==='i')h+=lrnNoteHTML(b[1],b[2]);
    else if(k==='t')h+=lrnTableHTML(b[1],b[2],b[3]);
    else if(k==='s')h+='<figure class="lrn-fig">'+lrnSchema(b[1])+(b[1].leg&&b[1].t!=='ruine'?'<figcaption>'+lrnInline(b[1].leg)+'</figcaption>':'')+'</figure>';
  });
  if(l.eq){var S=typeof EQ_STRATS!=='undefined'&&EQ_STRATS.find(function(s){return s.id===l.eq});if(S){var r=lrnStratHTML(S,n);h+=r.html;toc=toc.concat(r.toc)}}
  return {html:h,toc:toc};
}
function lrnExempleHTML(titre,lignes,res){
  return '<div class="lrn-ex"><span class="lrn-ex-k">'+lrnIco('eq')+'Exemple</span>'+(titre?'<b class="lrn-ex-t">'+lrnInline(titre)+'</b>':'')
    +'<div class="lrn-ex-l">'+(lignes||[]).map(function(r){
      return Array.isArray(r)?'<div class="lrn-ex-r'+(r[2]?' '+r[2]:'')+'"><span>'+lrnInline(r[0])+'</span><b>'+lrnInline(r[1])+'</b></div>':'<p>'+lrnInline(r)+'</p>'}).join('')+'</div>'
    +(res?'<p class="lrn-ex-res">'+lrnInline(res)+'</p>':'')+'</div>';
}
var LRN_NOTES={savoir:['savoir','À savoir'],attention:['alerte','Attention'],astuce:['eclair','Astuce'],minotor:['livre','Dans Minotor'],idee:['savoir','L’idée'],origine:['savoir','D’où elle vient']};
function lrnNoteHTML(type,txt){
  var N=LRN_NOTES[type]||LRN_NOTES.savoir;
  return '<aside class="lrn-note '+dicoE(type)+'"><span class="lrn-note-i">'+lrnIco(N[0])+'</span><div><b>'+N[1]+'</b><p>'+lrnInline(txt)+'</p></div></aside>';
}
// Un tableau de trois colonnes ou plus, dont les cases disent des phrases, devient au téléphone une carte par ligne
// (chaque case précédée du nom de sa colonne, data-l) : rien ne s'écrase en colonnes d'un mot.
function lrnTableHTML(cols,lignes,leg){
  cols=cols||[];lignes=lignes||[];
  var cartes=cols.length>=3&&lignes.some(function(r){return r.slice(1).some(function(c){return lrnTexte(c).length>16})});
  return '<div class="lrn-tab-w" data-carre><table class="lrn-tbl'+(cartes?' lrn-tbl-c':'')+'">'+(leg?'<caption>'+lrnInline(leg)+'</caption>':'')
    +'<thead><tr>'+cols.map(function(c){return '<th scope="col">'+lrnInline(c)+'</th>'}).join('')+'</tr></thead>'
    +'<tbody>'+lignes.map(function(r){return '<tr>'+r.map(function(c,i){return i?(cartes?'<td data-l="'+dicoE(lrnTexte(cols[i]||''))+'"><span>'+lrnInline(c)+'</span></td>':'<td>'+lrnInline(c)+'</td>'):'<th scope="row">'+lrnInline(c)+'</th>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
}
/* La méthode d'une stratégie, telle que l'équation du risque la connaît (outils/equation/strategies.js). */
function lrnStratHTML(S,n){
  var toc=[],h='',id;
  id='lrn-s-'+(++n);toc.push({id:id,h:'La méthode pas à pas'});
  h+='<h2 class="lrn-h" id="'+id+'">La méthode pas à pas</h2><ol class="lrn-ol">'+(S.etapes||[]).map(function(t,i){return '<li><span class="lrn-ol-n" aria-hidden="true">'+(i+1)+'</span><span>'+dicoT(t)+'</span></li>'}).join('')+'</ol>';
  var E=S.entree||[{nom:'Dynamique',regle:'Pas de dynamique, pas d’entrée.',dit:'Le mouvement qui précède l’entrée est rapide, franc.'},{nom:'Matelas',regle:'Pas de matelas, pas d’entrée.',dit:'Le prix a corrigé et posé une base avant que tu entres.'}];
  id='lrn-s-'+(++n);toc.push({id:id,h:'Ses règles d’entrée'});
  h+='<h2 class="lrn-h" id="'+id+'">Ses règles d’entrée</h2><div class="ap-gr-b lrn-regles">'+E.map(function(e){
    return '<div class="ap-li lrn-rg"><span class="lrn-rg-i" aria-hidden="true">'+lrnIco('bouclier')+'</span><span class="lrn-rg-t"><b>'+dicoT(e.nom)+' · '+dicoT(e.regle)+'</b><em>'+dicoT(e.dit)+'</em></span></div>'}).join('')+'</div>';
  id='lrn-s-'+(++n);toc.push({id:id,h:'Quand elle marche'});
  h+='<h2 class="lrn-h" id="'+id+'">Quand elle marche, et quand l’éviter</h2><div class="lrn-duo">'
    +'<div class="lrn-duo-c"><span class="lrn-duo-k">'+lrnIco('coche')+'Le marché qu’elle aime</span><p>'+dicoT(S.aime||'')+'</p></div>'
    +'<div class="lrn-duo-c"><span class="lrn-duo-k">'+lrnIco('alerte')+'Ce qui la piège</span><p>'+dicoT(S.evite||'')+'</p></div></div>';
  if(S.origine)h+=lrnNoteHTML('origine',S.origine+'.');
  h+=lrnNoteHTML('minotor','Dans l’équation du risque, « Ta stratégie » peut être celle-ci : l’équation regarde alors ce qui compte pour elle, et ses règles d’entrée deviennent des règles de ta Discipline. Une méthode décrite, jamais un conseil d’achat ou de vente.');
  return {html:h,toc:toc};
}
/* La page d'une annonce (MT_NX_IND du Mode Trading). */
function lrnAnnCorps(l){
  var x=l.ann,toc=[],h='',n=0,id;
  id='lrn-s-'+(++n);toc.push({id:id,h:'Pourquoi elle compte'});
  h+='<h2 class="lrn-h" id="'+id+'">Pourquoi elle compte</h2><p>'+dicoT(x.pq)+'</p>';
  id='lrn-s-'+(++n);toc.push({id:id,h:'Pour le Nasdaq'});
  h+='<h2 class="lrn-h" id="'+id+'">Pour le Nasdaq, d’habitude</h2><div class="lrn-duo">'
    +'<div class="lrn-duo-c"><span class="lrn-duo-k">Un chiffre plus fort que prévu</span>'+lrnVerdictPil(x.haut)+'<p>'+dicoT(x.tH)+'</p></div>'
    +'<div class="lrn-duo-c"><span class="lrn-duo-k">Un chiffre plus faible que prévu</span>'+lrnVerdictPil(x.bas)+'<p>'+dicoT(x.tB)+'</p></div></div>';
  if(LRN_ANN_QUAND[x.k]){id='lrn-s-'+(++n);toc.push({id:id,h:'Quand elle tombe'});h+='<h2 class="lrn-h" id="'+id+'">Quand elle tombe</h2><p>'+dicoT(LRN_ANN_QUAND[x.k])+'</p>'}
  h+=lrnNoteHTML('savoir','Une lecture des réactions habituelles du marché, jamais une prévision ni un conseil : un même chiffre peut être lu autrement selon ce que le marché attendait. Le jour venu, le Mode Trading te montre l’annonce, son compte à rebours et le chiffre qui tombe.');
  l.m=['mt','cal'];
  return {html:h,toc:toc};
}
function lrnParcoursHTML(p){
  var r=lrnRayon(p.r),L=lrnPcLecons(p),v=lrnPcAvance(p),fini=v.n&&v.lues>=v.n,min=lrnPcMinutes(p);
  var niv=Math.round(L.reduce(function(a,l){return a+(l.n||1)},0)/Math.max(1,L.length));
  var an=typeof apAnneau==='function'?apAnneau(v.n?v.lues/v.n:0,{t:fini?'pos':'neu',ep:11,w:112,cls:'lrn-pc-an lrn-pc-an-g',c:'<b>'+v.lues+'<small>/'+v.n+'</small></b><em>lues</em>',lib:v.lues+' leçons lues sur '+v.n}):'';
  var cta=fini?'Revoir depuis le début':v.lues?'Continuer':'Commencer',cible=fini?L[0]:(v.suite||L[0]);
  var h=lrnBarreHTML('Learning','<span class="lrn-lb-ry">'+lrnTuile(r,'plan')+'<span>Parcours</span></span>');
  h+='<article class="lrn-pc" style="'+lrnStyle(r)+'" aria-labelledby="lrn-pc-t"><header class="lrn-pc-h">'
    +'<div class="lrn-pc-g"><div class="lrn-art-m">'+lrnTuile(r,'plan')+'<span class="lrn-art-ry">Parcours · '+dicoE(r.n)+'</span>'+lrnNivHTML(niv)+'<span class="lrn-c-d">'+lrnIco('horloge')+min+' min</span></div>'
      +'<h1 id="lrn-pc-t" tabindex="-1">'+dicoT(p.t)+'</h1><p class="lrn-art-s">'+dicoT(p.p)+'</p>'
      +'<div class="lrn-pc-a">'+(cible?'<button type="button" class="lrn-or" data-lrn-ouvrir="'+cible.i+'" data-lrn-par="'+p.i+'" data-lrn-depc="1">'+lrnIco('lire')+cta+(cible&&!fini&&v.lues?' · leçon '+(p.l.indexOf(cible.i)+1):'')+'</button>':'')
        +(fini?'<span class="lrn-et lue">'+lrnRond(true)+'Parcours terminé</span>':'')+'</div></div>'
    +'<div class="lrn-pc-d">'+an+'</div></header>'
    +'<ol class="lrn-pc-l">'+L.map(function(l,k){var e=lrnEtat(l.i),rl=lrnRayon(l.r);
      return '<li class="lrn-pc-s'+(e==='lue'?' lue':'')+(cible&&cible.i===l.i&&!fini?' suite':'')+'"><button type="button" class="lrn-pc-b" data-lrn-ouvrir="'+l.i+'" data-lrn-par="'+p.i+'" data-lrn-depc="1" aria-label="'+dicoE('Leçon '+(k+1)+' : '+l.t+(e==='lue'?' (lue)':''))+'">'
        +'<span class="lrn-pc-n" aria-hidden="true">'+(e==='lue'?lrnIco('coche'):(k+1))+'</span>'
        +'<span class="lrn-pc-x"><b>'+dicoT(l.t)+'</b><small>'+dicoT(lrnTexte(l.s))+'</small>'
          +'<span class="lrn-pc-m">'+(rl.k!==p.r?'<span class="lrn-c-ry">'+dicoE(rl.n)+'</span>':'')+lrnNivHTML(l.n)+'<span class="lrn-c-d">'+lrnIco('horloge')+lrnMinutes(l)+' min</span>'+(e==='cours'?'<span class="lrn-et cours">'+lrnIco('lire')+'Commencée</span>':'')+'</span></span>'
        +lrnIco('droite','lrn-chev')+'</button></li>'}).join('')+'</ol>'
    +'</article>';
  return h;
}

/* ══════ Le quiz d'une leçon ══════ */
/* Les réponses dans un ordre fixe par leçon (le même à chaque visite), jamais la bonne toujours au même rang. */
function lrnOrdre(id,n,k){var s=lrnHash(id+':'+k)||1,a=[];for(var i=0;i<n;i++)a.push(i);for(var j=n-1;j>0;j--){s=s*16807%2147483647;var r=s%(j+1),x=a[j];a[j]=a[r];a[r]=x}return a}
function lrnQuizLeconHTML(l){
  if(!LRN.lq||LRN.lq.id!==l.i)LRN.lq={id:l.i,rep:(l.q||[]).map(function(){return null})};
  var R=LRN.lq.rep,fait=R.filter(function(x){return x!=null}).length,juste=R.filter(function(x,i){return x!=null&&x===l.q[i][2]}).length,x=lrnD().lecons[l.i]||{};
  var h='<section class="lrn-qzl" id="lrn-qzl" aria-labelledby="lrn-qzl-t"><div class="lrn-qzl-h"><h2 id="lrn-qzl-t">'+lrnIco('quiz')+'Vérifie ce que tu as retenu</h2>'
    +'<span class="ap-badge" id="lrn-qzl-sc">'+(fait>=R.length?juste+' / '+R.length+' justes':(x.q!=null?'Ton meilleur : '+x.q+' / '+(x.qt||R.length)+' · ':'')+R.length+' questions')+'</span></div>';
  l.q.forEach(function(q,k){
    var rep=R[k],o=lrnOrdre(l.i,q[1].length,k),done=rep!=null;
    h+='<div class="lrn-qq'+(done?(rep===q[2]?' ok':' ko'):'')+'" role="group" aria-labelledby="lrn-qq-'+k+'"><p class="lrn-qq-t" id="lrn-qq-'+k+'"><span>'+(k+1)+'</span>'+lrnInline(q[0])+'</p><div class="lrn-qq-o">'
      +o.map(function(i,j){var cl=done?(i===q[2]?' juste':(i===rep?' faux':' eteint')):'';
        return '<button type="button" class="dc2-op'+cl+'" data-lrn-rep="'+k+':'+i+'"'+(done?' aria-disabled="true"':'')+'><kbd>'+String.fromCharCode(65+j)+'</kbd><span>'+lrnInlineNu(q[1][i])+'</span>'
          +(done&&i===q[2]?dicoMarqueRep(true):done&&i===rep?dicoMarqueRep(false):'')+'</button>'}).join('')+'</div>'
      +(done?'<div class="dc2-qz-ex '+(rep===q[2]?'ok':'ko')+'" role="status"><b>'+dicoMarqueRep(rep===q[2])+(rep===q[2]?'Bonne réponse':'Pas tout à fait')+'</b><p>'+lrnInline(q[3]||'')+'</p></div>':'')
      +'</div>';
  });
  if(fait>=R.length)h+='<div class="lrn-qzl-f"><p>'+(juste===R.length?'Sans faute : la leçon est acquise.':juste?'Relis les corrections : elles disent l’essentiel.':'Relis la leçon, puis retente : les corrections t’aident.')+'</p><button type="button" class="dc2-btn" data-lrn="requiz">'+lrnIco('fleche')+'Recommencer le quiz</button></div>';
  return h+'</section>';
}
function lrnRepondre(k,i){
  var P=LRN.page,l=P&&lrnLecon(P.id);if(!l||!LRN.lq||LRN.lq.id!==l.i||LRN.lq.rep[k]!=null)return;
  LRN.lq.rep[k]=i;
  var R=LRN.lq.rep,fini=R.every(function(x){return x!=null});
  if(fini){var juste=R.filter(function(x,j){return x===l.q[j][2]}).length,a=lrnD(),x=a.lecons[l.i]||(a.lecons[l.i]={});
    x.q=Math.max(x.q||0,juste);x.qt=R.length;var lu=lrnMarquerLue(l.i);if(!lu)dicoSauver();lrnEtatMaj(l.i)}
  var s=document.getElementById('lrn-qzl');if(s)s.outerHTML=lrnQuizLeconHTML(l);
  var q=document.querySelectorAll('#lrn-qzl .lrn-qq')[k],f=q&&q.querySelector('.dc2-qz-ex');
  if(f){f.setAttribute('tabindex','-1');f.focus({preventScroll:true})}
}
function lrnEtatMaj(id){var e=document.getElementById('lrn-art-et');if(e)e.innerHTML=lrnEtatHTML(id);document.querySelectorAll('#lrn-page .lrn-art-pcs[data-lrn-ouvrir="'+id+'"]').forEach(function(b){b.classList.toggle('lue',lrnEtat(id)==='lue')})}

/* ══════ Lire jusqu'au bout : la leçon est lue ══════ */
function lrnObsDemarrer(){
  var f=document.getElementById('lrn-fin');if(!f||typeof IntersectionObserver==='undefined')return;
  LRN.io=new IntersectionObserver(function(E){
    if(!E.some(function(e){return e.isIntersecting}))return;
    var P=LRN.page;if(!P||P.t!=='lecon')return;
    var reste=6000-(Date.now()-LRN.ouvertA);
    // Une leçon courte, tout entière à l'écran dès l'ouverture : elle compte après quelques secondes.
    if(reste>0){clearTimeout(LRN._lu);LRN._lu=setTimeout(function(){var g=document.getElementById('lrn-fin');if(!g||!LRN.page||LRN.page.id!==P.id)return;var r=g.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)lrnLueMaintenant(P.id)},reste+40);return}
    lrnLueMaintenant(P.id);
  });
  LRN.io.observe(f);
}
function lrnLueMaintenant(id){if(lrnMarquerLue(id)){lrnEtatMaj(id);var v=document.getElementById('lrn-vif');if(v)v.textContent='Leçon lue : '+((lrnLecon(id)||{}).t||'')}}
function lrnObsStop(){if(LRN.io){try{LRN.io.disconnect()}catch(e){}LRN.io=null}clearTimeout(LRN._lu)}
function lrnProgMaj(){
  var b=document.getElementById('lrn-lb-pr'),a=document.getElementById('lrn-art-b');if(!b||!a)return;
  var r=a.getBoundingClientRect(),tot=r.height-innerHeight*.6,fait=-r.top+lrnHautBarre()+60;
  b.style.setProperty('--p',Math.max(0,Math.min(100,tot>0?fait/tot*100:100)).toFixed(1)+'%');
  var T=document.querySelectorAll('#lrn-page .lrn-toc a');if(!T.length)return;
  var cur=null;T.forEach(function(x){var s=document.getElementById(x.dataset.lrnToc);if(s&&s.getBoundingClientRect().top<lrnHautBarre()+140)cur=x});
  T.forEach(function(x){var on=x===cur;x.classList.toggle('on',on);if(on)x.setAttribute('aria-current','location');else x.removeAttribute('aria-current')});
}
window.addEventListener('scroll',function(){if(LRN.page&&LRN.page.t==='lecon'&&!LRN._raf){LRN._raf=requestAnimationFrame(function(){LRN._raf=0;lrnProgMaj()})}},{passive:true});

/* ══════ Les schémas : dessinés en SVG, aux classes de la feuille (le mode clair les suit) ══════ */
function lrnSchema(s){
  try{
    if(s.t==='calc')return lrnScCalc(s);
    if(s.t==='dd4')return lrnScDD4(s);
    if(s.t==='barres')return lrnScBarres(s);
    if(s.t==='journee')return lrnScJournee(s);
    if(s.t==='courbes')return lrnScCourbes(s);
    if(s.t==='bougies')return lrnScBougies(s);
    if(s.t==='ruine')return lrnScRuine(s);
    if(s.t==='profil')return lrnScProfil(s);
  }catch(e){console.error(e)}
  return '';
}
function lrnN(v,d){d=d==null?0:d;var s=Math.abs(v).toFixed(d).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,' ');return (v<0?'−':'')+s}
/* Un calcul en cartes : [{v, l}, '÷', {v, l}, '=', {v, l, r:1}]. */
function lrnScCalc(s){
  return '<div class="lrn-calc" role="img" aria-label="'+dicoE(s.lib||(s.e||[]).map(function(x){return typeof x==='string'?x:x.v+' ('+x.l+')'}).join(' '))+'">'+(s.e||[]).map(function(x){
    if(typeof x==='string')return '<span class="lrn-calc-op" aria-hidden="true">'+dicoE(x)+'</span>';
    return '<span class="lrn-calc-c'+(x.r?' res':'')+(x.ton?' '+x.ton:'')+'" aria-hidden="true"><b>'+dicoT(x.v)+'</b><small>'+dicoT(x.l)+'</small></span>'}).join('')+'</div>';
}
/* Les quatre drawdowns sur la même séance de cinq jours : statique, EOD, sur le solde, intraday. */
function lrnScDD4(s){
  var dep=s.dep||50000,dd=s.dd||2000,J=s.jours||[];
  // La courbe : pour chaque jour, ouverture → plus haut latent (h) → solde clôturé le plus haut (s) → clôture (c).
  var P=[{x:0,y:dep,j:0}],x=0;J.forEach(function(j,k){P.push({x:++x,y:j.h,j:k,lat:1},{x:++x,y:j.s,j:k,ferme:1},{x:++x,y:j.c,j:k,clo:1})});
  var types=[['statique','Statique','Le seuil ne bouge jamais.'],['eod','EOD','Il monte avec ta meilleure clôture, la nuit.'],['solde','Sur le solde','Il monte avec ton meilleur solde clôturé, trade après trade.'],['intraday','Intraday','Il monte avec ton meilleur latent, même un trade qui revient.']];
  function seuil(t){
    var Q=[],maxC=dep,maxS=dep,maxL=dep;
    P.forEach(function(p,i){
      if(t==='intraday'&&p.lat)maxL=Math.max(maxL,p.y);
      if(t==='solde'&&(p.ferme||p.clo))maxS=Math.max(maxS,p.y);
      var y=t==='statique'?dep-dd:t==='eod'?Math.min(dep,maxC-dd):t==='solde'?Math.min(dep,maxS-dd):Math.min(dep,maxL-dd);
      Q.push({x:p.x,y:y});
      if(t==='eod'&&p.clo)maxC=Math.max(maxC,p.y);
    });
    return Q;
  }
  var lo=dep-dd-300,hi=Math.max.apply(null,P.map(function(p){return p.y}))+300,W=300,H=150,pl=8,pr=8,pt=26,pb=22;
  var X=function(v){return pl+(v/x)*(W-pl-pr)},Y=function(v){return pt+(hi-v)/(hi-lo)*(H-pt-pb)};
  return '<div class="lrn-dd4">'+types.map(function(T){
    var Q=seuil(T[0]),fin=Q[Q.length-1].y;
    // Le seuil EOD saute à la clôture du jour (puis tient toute la séance suivante), celui sur le solde quand un trade se
    // clôture : deux escaliers ; l'intraday suit le latent, trait pour trait.
    var sp='';Q.forEach(function(q,i){var xs=X(q.x).toFixed(1),ys=Y(q.y).toFixed(1);
      sp+=!i?'M'+xs+','+ys:T[0]==='eod'?'V'+ys+'H'+xs:T[0]==='solde'||T[0]==='statique'?'H'+xs+'V'+ys:'L'+xs+','+ys});
    var ep='';P.forEach(function(p,i){ep+=(i?'L':'M')+X(p.x).toFixed(1)+','+Y(p.y).toFixed(1)});
    var jours='';for(var k=1;k<J.length;k++){var xx=X(k*3);jours+='<line class="lrn-sc-j" x1="'+xx.toFixed(1)+'" x2="'+xx.toFixed(1)+'" y1="'+pt+'" y2="'+(H-pb)+'"/>'}
    return '<div class="lrn-dd"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+dicoE('Drawdown '+T[1]+' : seuil final à '+lrnN(fin)+' $. '+T[2])+'">'
      +'<text class="lrn-sc-tt" x="'+pl+'" y="15">'+T[1]+'</text><text class="lrn-sc-tv" x="'+(W-pr)+'" y="15" text-anchor="end">seuil final '+lrnN(fin)+' $</text>'
      +jours+'<line class="lrn-sc-dep" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(dep).toFixed(1)+'" y2="'+Y(dep).toFixed(1)+'"/>'
      +'<path class="lrn-sc-eq" d="'+ep+'"/><path class="lrn-sc-seuil" d="'+sp+'"/>'
      +'<text class="lrn-sc-l" x="'+(pl+2)+'" y="'+(Y(dep)+14).toFixed(1)+'">départ '+lrnN(dep)+' $</text></svg><p>'+dicoT(T[2])+'</p></div>'}).join('')+'</div>';
}
/* Des barres : [{l, v, txt}] ; ton 'neu' (gris), 'auto' (gain vert, perte rouge). */
function lrnScBarres(s){
  var B=s.barres||[],W=lrnScW(),H=s.h||190,pt=26,pb=34,max=s.max||Math.max.apply(null,B.map(function(b){return Math.abs(b.v)}))||1,neg=B.some(function(b){return b.v<0});
  var z=neg?pt+(H-pt-pb)/2:H-pb,amp=neg?(H-pt-pb)/2:(H-pt-pb),bw=Math.min(64,(W-20)/B.length*.5);
  var svg='<svg class="lrn-bars" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+dicoE(s.lib||B.map(function(b){return b.l+' : '+(b.txt||b.v)}).join(' ; '))+'">'
    +'<line class="lrn-sc-z" x1="6" x2="'+(W-6)+'" y1="'+z.toFixed(1)+'" y2="'+z.toFixed(1)+'"/>';
  B.forEach(function(b,i){
    var cx=10+(i+.5)*(W-20)/B.length,hh=Math.max(2,Math.abs(b.v)/max*amp),y=b.v>=0?z-hh:z,ton=s.ton==='auto'?(b.v>0?'pos':b.v<0?'neg':'ora'):(b.ton||'neu');
    svg+='<rect class="lrn-sc-b ap-t-'+ton+'" x="'+(cx-bw/2).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="4"/>'
      +'<text class="lrn-sc-v" x="'+cx.toFixed(1)+'" y="'+(b.v>=0?y-7:y+hh+14).toFixed(1)+'" text-anchor="middle">'+dicoE(b.txt!=null?b.txt:b.v)+'</text>'
      +'<text class="lrn-sc-l" x="'+cx.toFixed(1)+'" y="'+(H-12)+'" text-anchor="middle">'+dicoE(b.l)+'</text>';
  });
  return svg+'</svg>';
}
/* La place des étiquettes d'un schéma : chacune essaie ses places dans l'ordre et prend la première qui ne touche ni un trait,
   ni une boîte (une bougie, un point, une autre étiquette), ni le bord ; sinon celle qui en touche le moins. Les largeurs sont
   mesurées dans la police de la page. */
var _lrnMes=null;
/* La largeur d'un schéma, en unités du dessin : 640 sur un grand écran ; au téléphone, la largeur de la colonne, pour qu'un
   texte de 11,5 s'y lise à 11,5 px (le schéma se resserre au lieu de rapetisser). */
function lrnScW(){var w=window.innerWidth||1024;return w<700?Math.max(288,Math.round(w-32)):640}
function lrnLarg(t,px,gr){
  try{if(!_lrnMes)_lrnMes={c:document.createElement('canvas').getContext('2d'),f:getComputedStyle(document.getElementById('lrn')||document.body).fontFamily};
    _lrnMes.c.font=(gr||600)+' '+px+'px '+_lrnMes.f;return _lrnMes.c.measureText(String(t)).width}
  catch(e){return String(t).length*px*.6}
}
function lrnCoupe(t,b){var x=t[0],y=t[1],dx=t[2]-x,dy=t[3]-y,P=[-dx,dx,-dy,dy],Q=[x-b[0],b[2]-x,y-b[1],b[3]-y],u0=0,u1=1;
  for(var i=0;i<4;i++){if(P[i]===0){if(Q[i]<0)return false}else{var r=Q[i]/P[i];if(P[i]<0){if(r>u1)return false;if(r>u0)u0=r}else{if(r<u0)return false;if(r<u1)u1=r}}}
  return u0<=u1}
function lrnBoite(x,y,an,w){var x0=an==='end'?x-w:an==='middle'?x-w/2:x;return [x0-3,y-11,x0+w+3,y+3.5]}
// Un trait = [x1, y1, x2, y2, son tracé, son poids] : une courbe barrée compte une fois, une courbe pleine plus qu'un pointillé.
function lrnPlacer(C,O,W,H){
  var best=null;
  C.forEach(function(c,k){
    var b=lrnBoite(c.x,c.y,c.an,c.w),n=k,vu={};
    if(b[0]<0||b[2]>W||b[1]<0||b[3]>H)n+=1000;
    O.t.forEach(function(t){if(!vu[t[4]]&&lrnCoupe(t,b)){vu[t[4]]=1;n+=t[5]}});
    O.b.forEach(function(o){if(b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1])n+=60});
    if(!best||n<best.n)best={c:c,b:b,n:n};
  });
  O.b.push(best.b);return best.c;
}
/* La journée de 0 h à 24 h, heure de Paris : des bandes [{de, a, lib, cls}] et des repères [{h, lib}]. */
function lrnScJournee(s){
  var W=lrnScW(),pl=8,pr=8,X=function(h){return pl+h/24*(W-pl-pr)},hm=function(t){var p=String(t).split(':');return (+p[0])+(+p[1]||0)/60};
  var B=s.bandes||[],rg=B.reduce(function(m,b){return Math.max(m,b.rang||0)},0),bas=22+rg*30+24;
  // Les étiquettes des repères : le meilleur placement parmi toutes les façons de les ancrer (au milieu, à droite ou à
  // gauche de leur trait) et quatre rangées au plus : aucune étiquette n'en touche une autre, aucun trait n'en traverse une,
  // le moins de rangées possible, puis le plus d'étiquettes centrées.
  var R=(s.reperes||[]).map(function(r){var xx=X(hm(r.h)),t=r.h+' '+r.lib;return {xx:xx,t:t,w:lrnLarg(t,11,500)}}).sort(function(a,b){return a.xx-b.xx});
  var ANC=['middle','start','end'],best=null,n=R.length,tot=Math.pow(3,Math.min(n,6));
  for(var c=0;c<tot;c++){
    var Q=[],ok=true,cout=0,v=c;
    for(var i=0;i<n&&ok;i++){var r=R[i],an=ANC[n<=6?v%3:0];v=Math.floor(v/3);
      var x0=an==='end'?r.xx+3-r.w:an==='start'?r.xx-3:r.xx-r.w/2,x1=x0+r.w;
      if(x0<2||x1>W-2){ok=false;break}
      var k=0,libre=function(k){return Q.every(function(q){return !(q.k===k&&x0<q.x1+10&&x1>q.x0-10)&&!(q.k>k&&q.xx>x0-3&&q.xx<x1+3)&&!(q.k<k&&r.xx>q.x0-3&&r.xx<q.x1+3)})};
      while(k<4&&!libre(k))k++;
      if(k>=4){ok=false;break}
      Q.push({xx:r.xx,t:r.t,an:an,k:k,x0:x0,x1:x1});cout+=k*10+(an==='middle'?0:1)}
    if(ok&&(!best||cout<best.cout))best={Q:Q,cout:cout};
  }
  var P=best?best.Q:R.map(function(r,i){return {xx:r.xx,t:r.t,an:'middle',k:i%3,x0:r.xx-r.w/2,x1:r.xx+r.w/2}});
  var nb=P.reduce(function(m,q){return Math.max(m,q.k+1)},1),y0=bas+22,H=s.h||(P.length?y0+(nb-1)*15+8:bas+4);
  var svg='<svg class="lrn-jr" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+dicoE(s.lib||'La journée, heure de Paris')+'">';
  // les traits d'abord : les bandes passent dessus, leur nom n'est jamais barré
  P.forEach(function(r){svg+='<line class="lrn-jr-r" x1="'+r.xx.toFixed(1)+'" x2="'+r.xx.toFixed(1)+'" y1="16" y2="'+(y0+r.k*15-11)+'"/>'});
  B.forEach(function(b){var a=hm(b.de),z=hm(b.a);if(z<=a)z+=24;
    var y=22+(b.rang||0)*30;
    var bl=X(Math.min(z,24))-X(a),t=b.lib||'';
    while(t&&lrnLarg(t,12,600)>bl-14){t=t.length>2?t.replace(/.…?$/,'').replace(/\s+$/,'')+'…':''}
    svg+='<rect class="lrn-jr-b '+(b.cls||'')+'" x="'+X(a).toFixed(1)+'" y="'+y+'" width="'+bl.toFixed(1)+'" height="24" rx="7"/>'
      +(t?'<text class="lrn-jr-t" x="'+(X(a)+8).toFixed(1)+'" y="'+(y+16)+'">'+dicoE(t)+'</text>':'');
  });
  P.forEach(function(r){var ty=y0+r.k*15;
    svg+='<text class="lrn-jr-rt" x="'+(r.an==='end'?r.xx+3:r.an==='start'?r.xx-3:r.xx).toFixed(1)+'" y="'+ty+'" text-anchor="'+r.an+'">'+dicoE(r.t)+'</text>';
  });
  for(var h=0;h<=24;h+=3)svg+='<text class="lrn-jr-h" x="'+X(h).toFixed(1)+'" y="12" text-anchor="'+(h===0?'start':h===24?'end':'middle')+'">'+(h===24?'24 h':h+' h')+'</text>';
  return svg+'</svg>';
}
/* Des courbes : [{pts:[y…], cls, lib}] sur le même axe ; des niveaux [{y, lib, cls}] ; des étiquettes [{i, y, lib}]. */
function lrnScCourbes(s){
  var C=s.series||[],n=Math.max.apply(null,C.map(function(c){return c.pts.length})),all=[];C.forEach(function(c){all=all.concat(c.pts)});(s.niveaux||[]).forEach(function(v){all.push(v.y)});
  var lo=Math.min.apply(null,all),hi=Math.max.apply(null,all),m=(hi-lo)*.12||1;lo-=m;hi+=m;
  var W=lrnScW(),H=s.h||220,pl=10,pr=s.pr||86,pt=14,pb=18,X=function(i){return pl+i/(n-1)*(W-pl-pr)},Y=function(v){return pt+(hi-v)/(hi-lo)*(H-pt-pb)};
  var svg='<svg class="lrn-cb" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+dicoE(s.lib||'')+'">';
  (s.niveaux||[]).forEach(function(v){svg+='<line class="lrn-cb-n '+(v.cls||'')+'" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v.y).toFixed(1)+'" y2="'+Y(v.y).toFixed(1)+'"/><text class="lrn-cb-nt '+(v.cls||'')+'" x="'+(W-pr+6)+'" y="'+(Y(v.y)+4).toFixed(1)+'">'+dicoE(v.lib)+'</text>'});
  C.forEach(function(c){var d='';c.pts.forEach(function(v,i){if(v==null)return;d+=(d?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1)});svg+='<path class="lrn-cb-s '+(c.cls||'')+'" d="'+d+'"/>';
    if(c.lib){var k=c.pts.length-1;while(k>0&&c.pts[k]==null)k--;svg+='<text class="lrn-cb-st '+(c.cls||'')+'" x="'+(X(k)+6).toFixed(1)+'" y="'+(Y(c.pts[k])+4).toFixed(1)+'">'+dicoE(c.lib)+'</text>'}});
  // ce que les étiquettes des points ne doivent pas toucher : les courbes, les niveaux et leurs noms, les points
  var O={t:[],b:[]};
  C.forEach(function(c,ci){var a=null,pw=/\b(moy|bande)\b/.test(c.cls||'')?6:25;c.pts.forEach(function(v,i){if(v==null){a=null;return}var q=[X(i),Y(v)];if(a)O.t.push([a[0],a[1],q[0],q[1],'c'+ci,pw]);a=q});
    if(c.lib){var k=c.pts.length-1;while(k>0&&c.pts[k]==null)k--;O.b.push(lrnBoite(X(k)+6,Y(c.pts[k])+4,'start',lrnLarg(c.lib,11.5,600)))}});
  (s.niveaux||[]).forEach(function(v,vi){O.t.push([pl,Y(v.y),W-pr,Y(v.y),'n'+vi,/fort|neg/.test(v.cls||'')?12:6]);if(v.lib)O.b.push(lrnBoite(W-pr+6,Y(v.y)+4,'start',lrnLarg(v.lib,11.5,600)))});
  (s.points||[]).forEach(function(p){var xx=X(p.i),yy=Y(p.y);O.b.push([xx-6,yy-6,xx+6,yy+6])});
  (s.points||[]).forEach(function(p){var xx=X(p.i),yy=Y(p.y);svg+='<circle class="lrn-cb-p '+(p.cls||'')+'" cx="'+xx.toFixed(1)+'" cy="'+yy.toFixed(1)+'" r="4.5"/>';
    if(!p.lib)return;
    var w=lrnLarg(p.lib,11.5,700),hM={x:xx,y:yy-10,an:'middle',w:w},bM={x:xx,y:yy+19,an:'middle',w:w},dr={x:xx+9,y:yy+4,an:'start',w:w},ga={x:xx-9,y:yy+4,an:'end',w:w},
      hD={x:xx+7,y:yy-8,an:'start',w:w},hG={x:xx-7,y:yy-8,an:'end',w:w},bD={x:xx+7,y:yy+17,an:'start',w:w},bG={x:xx-7,y:yy+17,an:'end',w:w},
      hD2={x:xx+12,y:yy-15,an:'start',w:w},hG2={x:xx-12,y:yy-15,an:'end',w:w},bD2={x:xx+12,y:yy+24,an:'start',w:w},bG2={x:xx-12,y:yy+24,an:'end',w:w},
      h2={x:xx,y:yy-24,an:'middle',w:w},b2={x:xx,y:yy+33,an:'middle',w:w},
      c=lrnPlacer(p.bas?[bM,hM,dr,ga,bD,bG,hD,hG,bD2,bG2,hD2,hG2,b2,h2]:[hM,bM,dr,ga,hD,hG,bD,bG,hD2,hG2,bD2,bG2,h2,b2],O,W,H);
    svg+='<text class="lrn-cb-pt" x="'+c.x.toFixed(1)+'" y="'+c.y.toFixed(1)+'" text-anchor="'+c.an+'">'+dicoE(p.lib)+'</text>'});
  return svg+'</svg>';
}
/* Des bougies : [[o, h, l, c]…] ; des niveaux [{y, lib, cls}] ; une zone {de, a, y0, y1, lib} ; des repères [{i, lib, bas}]. */
function lrnScBougies(s){
  var B=s.b||[],all=[];B.forEach(function(b){all.push(b[1],b[2])});(s.niveaux||[]).forEach(function(v){all.push(v.y)});if(s.zone){all.push(s.zone.y0,s.zone.y1)}
  var lo=Math.min.apply(null,all),hi=Math.max.apply(null,all),m=(hi-lo)*.1||1;lo-=m;hi+=m;
  var W=lrnScW(),H=s.h||230,pl=8,pr=s.pr||92,pt=14,pb=14,n=B.length,cw=(W-pl-pr)/n,X=function(i){return pl+(i+.5)*cw},Y=function(v){return pt+(hi-v)/(hi-lo)*(H-pt-pb)};
  var svg='<svg class="lrn-bg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+dicoE(s.lib||'')+'">';
  if(s.zone){var z=s.zone;svg+='<rect class="lrn-bg-z" x="'+(X(z.de)-cw/2).toFixed(1)+'" y="'+Y(Math.max(z.y0,z.y1)).toFixed(1)+'" width="'+((z.a-z.de+1)*cw).toFixed(1)+'" height="'+Math.abs(Y(z.y0)-Y(z.y1)).toFixed(1)+'" rx="6"/>'}
  (s.niveaux||[]).forEach(function(v){svg+='<line class="lrn-bg-n '+(v.cls||'')+'" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v.y).toFixed(1)+'" y2="'+Y(v.y).toFixed(1)+'"/><text class="lrn-bg-nt '+(v.cls||'')+'" x="'+(W-pr+6)+'" y="'+(Y(v.y)+4).toFixed(1)+'">'+dicoE(v.lib)+'</text>'});
  B.forEach(function(b,i){var up=b[3]>=b[0],x=X(i),bw=Math.max(3,cw*.6),y1=Y(Math.max(b[0],b[3])),y2=Y(Math.min(b[0],b[3]));
    svg+='<line class="lrn-bg-m '+(up?'h':'b')+'" x1="'+x.toFixed(1)+'" x2="'+x.toFixed(1)+'" y1="'+Y(b[1]).toFixed(1)+'" y2="'+Y(b[2]).toFixed(1)+'"/>'
      +'<rect class="lrn-bg-c '+(up?'h':'b')+'" x="'+(x-bw/2).toFixed(1)+'" y="'+y1.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(1.5,y2-y1).toFixed(1)+'" rx="1.5"/>'});
  // ce que le nom de la zone et les repères ne doivent pas toucher : les bougies, les niveaux et leurs noms, l'un l'autre
  var O={t:[],b:[]},bw0=Math.max(3,cw*.6);
  B.forEach(function(b,i){var x=X(i);O.b.push([x-bw0/2,Y(Math.max(b[0],b[3])),x+bw0/2,Y(Math.min(b[0],b[3]))],[x-1,Y(b[1]),x+1,Y(b[2])])});
  (s.niveaux||[]).forEach(function(v,vi){O.t.push([pl,Y(v.y),W-pr,Y(v.y),'n'+vi,/fort|neg/.test(v.cls||'')?12:6]);if(v.lib)O.b.push(lrnBoite(W-pr+6,Y(v.y)+4,'start',lrnLarg(v.lib,11.5,600)))});
  if(s.zone&&s.zone.lib){var z2=s.zone,zw=lrnLarg(z2.lib,11.5,600),zg=X(z2.de)-cw/2,zd=X(z2.a)+cw/2,zh=Y(Math.max(z2.y0,z2.y1)),zb=Y(Math.min(z2.y0,z2.y1)),
      zm={x:W-pr+6,y:Y((z2.y0+z2.y1)/2)+4,an:'start',w:zw},
      zc=lrnPlacer(z2.lp==='marge'?[zm]:[{x:zg+2,y:zh-7,an:'start',w:zw},{x:zg+2,y:zb+16,an:'start',w:zw},{x:zd-2,y:zh-7,an:'end',w:zw},{x:zd-2,y:zb+16,an:'end',w:zw},zm],O,W,H);
    svg+='<text class="lrn-bg-zt" x="'+zc.x.toFixed(1)+'" y="'+zc.y.toFixed(1)+'" text-anchor="'+zc.an+'">'+dicoE(z2.lib)+'</text>'}
  (s.reperes||[]).forEach(function(r){var b=B[r.i],x=X(r.i),w=lrnLarg(r.lib,11.5,700),yh=Y(b[1]),yb=Y(b[2]),
      H1=[{x:x,y:yh-10,an:'middle',w:w},{x:x-6,y:yh-10,an:'start',w:w},{x:x+6,y:yh-10,an:'end',w:w}],
      B1=[{x:x,y:yb+20,an:'middle',w:w},{x:x-6,y:yb+20,an:'start',w:w},{x:x+6,y:yb+20,an:'end',w:w}],
      H2=[{x:x,y:yh-24,an:'middle',w:w}],B2=[{x:x,y:yb+34,an:'middle',w:w}],
      c=lrnPlacer(r.bas?B1.concat(H1,B2,H2):H1.concat(B1,H2,B2),O,W,H);
    svg+='<text class="lrn-bg-rt" x="'+c.x.toFixed(1)+'" y="'+c.y.toFixed(1)+'" text-anchor="'+c.an+'">'+dicoE(r.lib)+'</text>'});
  return svg+'</svg>';
}
/* Un profil de volume : [[prix, volume]…] du plus haut au plus bas ; la zone de valeur [bas, haut] et le POC. */
function lrnScProfil(s){
  var N=s.niv||[],W=lrnScW(),rh=s.rh||15,pt=8,H=pt*2+N.length*rh,pl=74,pr=118,max=Math.max.apply(null,N.map(function(x){return x[1]}))||1,va=s.va||[-Infinity,-Infinity];
  var svg='<svg class="lrn-pf" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+dicoE(s.lib||'Un profil de volume')+'">';
  N.forEach(function(x,i){var y=pt+i*rh,w=Math.max(2,x[1]/max*(W-pl-pr)),dans=x[0]>=va[0]&&x[0]<=va[1],poc=x[0]===s.poc;
    svg+='<text class="lrn-pf-p" x="'+(pl-10)+'" y="'+(y+rh*.72).toFixed(1)+'" text-anchor="end">'+lrnN(x[0],x[0]%1?2:0)+'</text>'
      +'<rect class="lrn-pf-b'+(poc?' poc':dans?' va':'')+'" x="'+pl+'" y="'+(y+2).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(rh-4)+'" rx="3"/>';
    var tag=poc?'POC':x[0]===va[1]?'Haut de la zone':x[0]===va[0]?'Bas de la zone':'';
    if(tag)svg+='<text class="lrn-pf-t" x="'+(pl+w+8).toFixed(1)+'" y="'+(y+rh*.72).toFixed(1)+'">'+tag+'</text>';
  });
  return svg+'</svg>';
}
/* Le risque d'une série de pertes : la probabilité d'au moins une série de k pertes de suite en n trades (calculée). */
function lrnSerieProba(n,p,k){
  // q[j] = probabilité d'être sur une série en cours de j pertes sans avoir encore atteint k
  var q=[1];for(var j=1;j<k;j++)q.push(0);var hit=0;
  for(var t=0;t<n;t++){var nq=[];for(var j2=0;j2<k;j2++)nq.push(0);
    for(var j3=0;j3<k;j3++){if(!q[j3])continue;nq[0]+=q[j3]*(1-p);if(j3+1>=k)hit+=q[j3]*p;else nq[j3+1]+=q[j3]*p}
    q=nq}
  return hit;
}
function lrnScRuine(s){
  var n=s.n||100,R=s.reussite||[.4,.5,.6],K=s.k||[4,6,8,10];
  var rows=R.map(function(r){return [Math.round(r*100)+' % de trades gagnants'].concat(K.map(function(k){var pr=lrnSerieProba(n,1-r,k);return pr>=.995?'presque sûr':pr<.005?'moins de 1 %':Math.round(pr*100)+' %'}))});
  return lrnTableHTML(['Sur '+n+' trades'].concat(K.map(function(k){return k+' pertes de suite'})),rows,s.leg||'');
}

/* ══════ L'entraînement : les instruments et le quiz des leçons ══════ */
function lrnKsMaj(){
  var h=document.getElementById('lrn-ks');if(!h)return;
  var nL=LRN_LECONS.length,lues=lrnLues(LRN_LECONS),ap=dicoAppris(),nT=DICO_TERMES.length,dus=dicoDus('tous').length,se=dicoSerieVue(),a=dicoD(),lq=lrnD().lquiz;
  var k=function(lab,val,sous,extra){return '<div class="lrn-k"><span>'+lab+'</span><b>'+val+'</b>'+(extra||'')+'<em>'+sous+'</em></div>'};
  h.innerHTML=k('Leçons lues',lues+'<small>/'+nL+'</small>',nL-lues?dicoPlur(nL-lues,'à découvrir','à découvrir'):'Toute la bibliothèque',dicoPiste(nL?lues/nL:0,'lrn-k-b'))
    +k('Termes appris',ap+'<small>/'+nT+'</small>','Sus '+DICO_APPRIS+' fois de suite',dicoPiste(ap/nT,'lrn-k-b'))
    +k('À revoir aujourd’hui',dus,dus?'Les cartes qui reviennent':'Rien d’urgent')
    +k('Série',se+'<small> '+(se>1?'jours':'jour')+'</small>',a.serie.max?'Record '+dicoPlur(a.serie.max,'jour'):'Un peu chaque jour')
    +k('Quiz du lexique',(a.quiz.faits?(a.quiz.meilleur||0):'—')+'<small>/10</small>',a.quiz.faits?dicoPlur(a.quiz.faits,'quiz fait','quiz faits'):'Pas encore tenté')
    +k('Quiz des leçons',(lq.faits?(lq.meilleur||0):'—')+'<small>/10</small>',lq.faits?dicoPlur(lq.faits,'quiz fait','quiz faits'):'Pas encore tenté');
}
function lrnQzLancer(){
  var a=lrnD(),toutes=[];
  LRN_LECONS.forEach(function(l){(l.q||[]).forEach(function(q,k){toutes.push({l:l.i,k:k,lu:!!(a.lecons[l.i]&&a.lecons[l.i].lu)})})});
  var lues=dicoAlea(toutes.filter(function(x){return x.lu})),autres=dicoAlea(toutes.filter(function(x){return !x.lu}));
  // Tes lectures d'abord ; une leçon ne donne pas plus de deux questions.
  var par={},qs=[];lues.concat(autres).forEach(function(x){if(qs.length>=10||(par[x.l]||0)>=2)return;par[x.l]=(par[x.l]||0)+1;qs.push(x)});
  qs.forEach(function(x){var q=lrnLecon(x.l).q[x.k];x.ops=dicoAlea(q[1].map(function(o,i){return i}));x.rep=null});
  LRN.qz={qs:qs,i:0,fini:false,score:0,record:false,lues:lues.length};
}
function lrnQzMaj(){
  var h=document.getElementById('lrn-qz');if(!h)return;
  var lq=lrnD().lquiz,Q=LRN.qz;
  var tete='<div class="dc2-plq-h"><span class="dc2-tuile">'+lrnIco('livre')+'</span><div><h3>Le quiz des leçons</h3><p>Dix questions tirées de la bibliothèque, tes lectures d’abord. Chaque réponse est expliquée, et la leçon est à un clic.</p></div>'
    +'<span class="dc2-x-pil">Record '+(lq.faits?(lq.meilleur||0)+'/10':'—')+'</span></div>';
  if(!Q){
    var nl=lrnLues(LRN_LECONS);
    h.innerHTML=tete+'<div class="dc2-qz-dep"><div class="dc2-qz-st"><div><b>'+(lq.faits?(lq.meilleur||0):'—')+'<small>/10</small></b><span>Ton meilleur score</span></div>'
      +'<div><b>'+(lq.faits||0)+'</b><span>'+(lq.faits>1?'Quiz faits':'Quiz fait')+'</span></div><div><b>'+nl+'</b><span>'+(nl>1?'Leçons lues':'Leçon lue')+'</span></div></div>'
      +'<p>'+(nl?'Les questions viennent d’abord de tes leçons lues, puis du reste de la bibliothèque.':'Tu n’as pas encore lu de leçon : les questions viendront de toute la bibliothèque.')+' Réponds à la souris, au doigt, ou avec les touches 1 à 4.</p>'
      +'<button type="button" class="dc2-btn clair large" data-lrn-qz="lancer">'+dicoIco('fleche')+'Lancer le quiz</button></div>';
    return;
  }
  var crans='<div class="dc2-qz-crans" aria-hidden="true">'+Q.qs.map(function(q,i){var b=lrnLecon(q.l).q[q.k][2];return '<i class="'+(q.rep==null?(i===Q.i&&!Q.fini?'cur':''):(q.rep===b?'ok':'ko'))+'"></i>'}).join('')+'</div>';
  if(Q.fini){
    var msg=Q.score===10?'Sans faute : la bibliothèque n’a plus de secret pour toi.':Q.score>=8?'Très solide : relis les quelques corrections.':Q.score>=5?'Une bonne base : les leçons corrigées ci-dessous t’aident à finir le travail.':'Les leçons t’attendent : relis-les, puis retente.';
    h.innerHTML=tete+crans+'<div class="dc2-qz-fin">'+dicoAnneauHTML(Q.score,Q.qs.length,'justes')
      +'<div><b>'+(Q.record?'<span class="dc2-rec ap-badge">Nouveau record</span>':'')+dicoE(msg)+'</b><div class="dc2-qz-fa"><button type="button" class="dc2-btn clair" data-lrn-qz="lancer">'+dicoIco('retourner')+'Rejouer</button></div></div></div>'
      +'<ol class="dc2-corr">'+Q.qs.slice().sort(function(x,y){var bx=lrnLecon(x.l).q[x.k][2],by=lrnLecon(y.l).q[y.k][2];return (x.rep===bx)-(y.rep===by)}).map(function(q){
        var l=lrnLecon(q.l),Qq=l.q[q.k],ok=q.rep===Qq[2];
        return '<li class="'+(ok?'ok':'ko')+'">'+dicoMarqueRep(ok,'dc2-corr-i')+'<div><button type="button" class="dc2-corr-t" data-lrn-ouvrir="'+l.i+'">'+dicoT(lrnTexte(Qq[0]))+'</button>'
          +(ok?'':'<small>Tu as répondu « '+dicoT(lrnTexte(Qq[1][q.rep]))+' » · la bonne réponse : « '+dicoT(lrnTexte(Qq[1][Qq[2]]))+' »</small>')
          +'<p>'+dicoT(lrnTexte(Qq[3]||''))+' <span class="lrn-corr-l">La leçon : '+dicoT(l.t)+'</span></p></div></li>'}).join('')+'</ol>';
    return;
  }
  var q=Q.qs[Q.i],l=lrnLecon(q.l),Qq=l.q[q.k],rep=q.rep!=null,r=lrnRayon(l.r);
  var ops='<div class="dc2-ops longs" role="group" aria-label="Les réponses">'+q.ops.map(function(o,k){var cl=rep?(o===Qq[2]?' juste':(o===q.rep?' faux':' eteint')):'';
    return '<button type="button" class="dc2-op'+cl+'" data-lrn-qz="rep" data-k="'+k+'"'+(rep?' aria-disabled="true"':'')+'><kbd>'+(k+1)+'</kbd><span>'+lrnInlineNu(Qq[1][o])+'</span>'
      +(rep&&o===Qq[2]?dicoMarqueRep(true):rep&&o===q.rep?dicoMarqueRep(false):'')+'</button>'}).join('')+'</div>';
  var ex='';
  if(rep){var ok=q.rep===Qq[2];
    ex='<div class="dc2-qz-ex '+(ok?'ok':'ko')+'" role="status"><b>'+dicoMarqueRep(ok)+(ok?'Bonne réponse':'Pas tout à fait')+'</b><p>'+lrnInline(Qq[3]||'')+'</p>'
      +'<div class="dc2-qz-fa"><button type="button" class="dc2-btn sm" data-lrn-ouvrir="'+l.i+'">'+dicoIco('livre')+'Relire la leçon</button>'
      +'<button type="button" class="dc2-btn clair" data-lrn-qz="suivante">'+(Q.i>=Q.qs.length-1?'Voir mon score':'Question suivante')+dicoIco('fleche')+'</button></div></div>'}
  h.innerHTML=tete+crans+'<div class="dc2-qz-q'+(Q.entre&&!dicoCalme()?' entre':'')+'" style="'+lrnStyle(r)+'"><div class="dc2-qz-n"><span>Question '+(Q.i+1)+' sur '+Q.qs.length+'</span>'
    +'<span class="dc2-pil">'+lrnTuile(r,null,'dc2-ct')+dicoE(l.t)+'</span></div><span class="dc2-qz-k">'+dicoE(r.n)+'</span><p class="dc2-qz-e">'+lrnInline(Qq[0])+'</p>'+ops+ex+'</div>';
  Q.entre=false;
}
function lrnQzAction(k,el){
  if(k==='lancer'){lrnQzLancer();LRN.qz.entre=true;lrnQzMaj();var o=document.querySelector('#lrn-qz .dc2-op');if(o)o.focus({preventScroll:true});return}
  var Q=LRN.qz;if(!Q)return;
  if(k==='rep'){if(el.getAttribute('aria-disabled')==='true')return;lrnQzRepondre(+el.dataset.k);return}
  if(k==='suivante'){
    if(Q.i>=Q.qs.length-1){
      Q.fini=true;var a=lrnD().lquiz;a.faits=(a.faits||0)+1;Q.record=Q.score>(a.meilleur||0)&&a.faits>1;
      a.meilleur=Math.max(a.meilleur||0,Q.score);a.dernier=Q.score;a.der=dicoAuj();dicoSerieTouche();dicoSauver();lrnQzMaj();lrnKsMaj();lrnHautMaj();
      var r=document.querySelector('#lrn-qz [data-lrn-qz="lancer"]');if(r)r.focus({preventScroll:true});
    }else{Q.i++;Q.entre=true;lrnQzMaj();var o=document.querySelector('#lrn-qz .dc2-op');if(o)o.focus({preventScroll:true})}
  }
}
function lrnQzRepondre(k){
  var Q=LRN.qz,q=Q&&Q.qs[Q.i];if(!q||q.rep!=null)return;
  q.rep=q.ops[k];if(q.rep===lrnLecon(q.l).q[q.k][2])Q.score++;
  lrnQzMaj();var s=document.querySelector('#lrn-qz [data-lrn-qz="suivante"]');if(s)s.focus({preventScroll:true});
}

/* ══════ La recherche ══════ */
var _lrnNorm={};
function lrnNormDe(l){
  if(_lrnNorm[l.i])return _lrnNorm[l.i];
  return (_lrnNorm[l.i]={t:dicoNorm(l.t),s:dicoNorm(lrnTexte(l.s)),k:dicoNorm(l.k||''),b:dicoNorm(lrnPlein(l))});
}
function lrnScoreL(l,q,mots){
  var x=lrnNormDe(l);
  if(x.t===q)return 1000;
  if(x.t.indexOf(q)===0)return 920;
  if((' '+x.t).indexOf(' '+q)>=0)return 860;
  if(x.t.indexOf(q)>=0)return 760;
  if((' '+x.k).indexOf(' '+q)>=0)return 700;
  if(x.s.indexOf(q)>=0)return 600;
  if(q.length>=3&&x.b.indexOf(q)>=0)return 420;
  if(mots.length>1&&mots.every(function(m){return m.length<2||x.b.indexOf(m)>=0||x.t.indexOf(m)>=0}))return 300;
  return -1;
}
function lrnChercher(q){
  q=dicoNorm(q).trim();if(!q)return [];
  var mots=q.split(/\s+/),R=[];
  lrnToutes().map(function(l){return {l:l,s:lrnScoreL(l,q,mots)}}).filter(function(x){return x.s>=0}).sort(function(a,b){return b.s-a.s||a.l.t.localeCompare(b.l.t,'fr')})
    .slice(0,6).forEach(function(x){R.push({k:'l',l:x.l})});
  dicoCherche(q).slice(0,5).forEach(function(t){R.push({k:'t',t:t})});
  lrnFirmes().filter(function(f){var n=dicoNorm(f.nom);return n.indexOf(q)===0||(' '+n).indexOf(' '+q)>=0||(q.length>=3&&n.indexOf(q)>=0)}).slice(0,3).forEach(function(f){R.push({k:'f',f:f})});
  LRN_PARCOURS.filter(function(p){return dicoNorm(p.t).indexOf(q)>=0}).slice(0,2).forEach(function(p){R.push({k:'p',p:p})});
  return R;
}
function lrnQSaisie(e){
  var q=e.target;LRN.q=q.value;LRN.sel=-1;
  if(LRN.onglet==='dico'){DICO.q=q.value;DICO.tout=false;dicoListeMaj();dicoNavMaj()}
  lrnResMaj();
}
function lrnResMaj(){
  var r=document.getElementById('lrn-res'),q=document.getElementById('lrn-q');if(!r||!q)return;
  if(!LRN.q.trim()){lrnResFermer();return}
  var R=LRN.onglet==='dico'?dicoCherche(LRN.q).slice(0,7).map(function(t){return {k:'t',t:t}}):lrnChercher(LRN.q);
  if(LRN.sel>=R.length)LRN.sel=R.length-1;
  var grp={l:'Leçons',t:'Dans le dictionnaire',f:'Prop firms',p:'Parcours'},der='',h='';
  R.forEach(function(x,i){
    if(x.k!==der&&LRN.onglet!=='dico'){der=x.k;h+='<div class="lrn-res-g" role="presentation">'+grp[x.k]+'</div>'}
    var sel=i===LRN.sel?' sel':'',att=' role="option" id="lrn-r-'+i+'" aria-selected="'+(i===LRN.sel)+'"';
    if(x.k==='l'){var r0=lrnRayon(x.l.r);h+='<div class="dc2-r lrn-r'+sel+'"'+att+' data-lrn-ouvrir="'+x.l.i+'" style="'+lrnStyle(r0)+'">'+lrnTuile(r0,x.l.ann?'calendrier':null,'lrn-r-tu')+'<b>'+dicoMarque(x.l.t,LRN.q)+'</b><span class="dc2-r-c">'+dicoE(r0.n)+'</span></div>'}
    else if(x.k==='t'){var c=dicoCat(x.t.c);h+='<div class="dc2-r'+sel+'"'+att+' data-ouvrir="'+x.t.i+'" style="'+dicoStyle(x.t)+'"><span class="dc2-pt"></span><b>'+dicoMarque(x.t.t,LRN.q)+'</b>'+(x.t.en?'<em>'+dicoMarque(x.t.en,LRN.q)+'</em>':'')+'<span class="dc2-r-c">'+dicoE(c.n)+'</span></div>'}
    else if(x.k==='f'){h+='<div class="dc2-r lrn-r'+sel+'"'+att+' data-lrn-firme="'+dicoE(x.f.id)+'">'+(typeof cpfLogo==='function'?cpfLogo(x.f,'lrn-r-lg'):'')+'<b>'+dicoMarque(x.f.nom,LRN.q)+'</b><span class="dc2-r-c">Son guide</span></div>'}
    else if(x.k==='p'){var rp=lrnRayon(x.p.r);h+='<div class="dc2-r lrn-r'+sel+'"'+att+' data-lrn-parcours="'+x.p.i+'" style="'+lrnStyle(rp)+'">'+lrnTuile(rp,'plan','lrn-r-tu')+'<b>'+dicoMarque(x.p.t,LRN.q)+'</b><span class="dc2-r-c">'+x.p.l.length+' leçons</span></div>'}
  });
  r.innerHTML=R.length?h:'<div class="dc2-r-vide">'+(LRN.onglet==='dico'?'Aucun terme ne correspond.':'Rien ne correspond. Essaie un mot plus court, un sigle (DLL, VWAP…) ou le mot anglais.')+'</div>';
  r.hidden=false;q.setAttribute('aria-expanded','true');
  if(LRN.sel>=0)q.setAttribute('aria-activedescendant','lrn-r-'+LRN.sel);else q.removeAttribute('aria-activedescendant');
  r._R=R;
}
function lrnResFermer(){var r=document.getElementById('lrn-res'),q=document.getElementById('lrn-q');if(r){r.hidden=true;r._R=null}if(q){q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')}LRN.sel=-1}
function lrnResOuvrir(x,depuis){
  lrnResFermer();
  if(x.k==='l')lrnOuvrir(x.l.i,{depuis:depuis});
  else if(x.k==='t')dicoOuvrir(x.t.i,depuis);
  else if(x.k==='f')lrnFirmeOuvrir(x.f.id);
  else if(x.k==='p')lrnParcoursOuvrir(x.p.i,{depuis:depuis});
}
function lrnQTouche(e){
  var r=document.getElementById('lrn-res'),R=(r&&r._R)||[],q=e.currentTarget;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    if(!q.value.trim())return;e.preventDefault();
    if(r.hidden){lrnResMaj();R=r._R||[]}
    if(!R.length)return;
    LRN.sel=e.key==='ArrowDown'?(LRN.sel+1)%R.length:(LRN.sel<=0?R.length-1:LRN.sel-1);lrnResMaj();
    var s=r.querySelector('.sel');if(s&&s.scrollIntoView)s.scrollIntoView({block:'nearest'});
  }else if(e.key==='Enter'){
    e.preventDefault();var x=R[LRN.sel>=0?LRN.sel:0];if(x)lrnResOuvrir(x,q);
  }else if(e.key==='Escape'){
    e.preventDefault();e.stopPropagation();
    if(r&&!r.hidden)lrnResFermer();
    else if(q.value){q.value='';LRN.q='';if(LRN.onglet==='dico'){DICO.q='';dicoListeMaj();dicoNavMaj()}}
  }
}

/* ══════ Les gestes ══════ */
function lrnFirmeOuvrir(id){
  if(typeof cpfAller!=='function')return;
  switchView('comparateur');setTimeout(function(){try{cpfAller('guide',id)}catch(e){console.error(e)}},30);
}
function lrnClic(e){
  var el;
  if(e.target.closest('a.lrn-tl,a.lrn-ll'))e.preventDefault();
  if((el=e.target.closest('[data-lrn-onglet]'))){lrnOnglet(el.dataset.lrnOnglet);return}
  if((el=e.target.closest('[data-lrn-signet]'))){e.preventDefault();lrnSignet(el.dataset.lrnSignet);return}
  if((el=e.target.closest('[data-lrn-ouvrir]'))){lrnOuvrir(el.dataset.lrnOuvrir,{par:el.dataset.lrnPar||(LRN.page&&LRN.page.par)||null,dePc:!!el.dataset.lrnDepc||!!(LRN.page&&LRN.page.dePc&&el.dataset.lrnPar),depuis:el});return}
  if((el=e.target.closest('[data-lrn-parcours]'))){lrnParcoursOuvrir(el.dataset.lrnParcours,{depuis:el});return}
  if((el=e.target.closest('[data-lrn-firme]'))){lrnResFermer();lrnFirmeOuvrir(el.dataset.lrnFirme);return}
  if((el=e.target.closest('[data-lrn-rayon]'))){LRN.ray=el.dataset.lrnRayon;LRN.niv=0;lrnOnglet('biblio',{haut:1});var t=document.getElementById('lrn-ry-'+LRN.ray);if(t)lrnFocusTitre(t);return}
  if((el=e.target.closest('[data-lrn-ray]'))){LRN.ray=el.dataset.lrnRay;lrnOngletRendre();lrnCascade();var c=document.querySelector('#lrn-chips [data-lrn-ray="'+LRN.ray+'"]');if(c)c.focus({preventScroll:true});return}
  if((el=e.target.closest('[data-lrn-niv]'))){LRN.niv=+el.dataset.lrnNiv;lrnOngletRendre();lrnCascade();var n=document.querySelector('#lrn-t-biblio [data-lrn-niv="'+LRN.niv+'"]');if(n)n.focus({preventScroll:true});return}
  if((el=e.target.closest('[data-lrn-ent]'))){lrnOnglet('ent',{haut:1});var c2=document.getElementById(el.dataset.lrnEnt);if(c2){c2.scrollIntoView({behavior:dicoCalme()?'auto':'smooth',block:'start'});var f=c2.querySelector('button:not([disabled])');if(f)setTimeout(function(){f.focus({preventScroll:true})},dicoCalme()?0:420)}return}
  if((el=e.target.closest('[data-lrn-go]'))){var k=el.dataset.lrnGo,d=LRN_MINOTOR[k],m=DICO_MINOTOR[k],fn=d?d[2]:m?m[1]:null;if(fn){try{fn()}catch(x){console.error(x)}}return}
  if((el=e.target.closest('[data-lrn-pas]'))){if(el.disabled)return;lrnPas(+el.dataset.lrnPas);return}
  if((el=e.target.closest('[data-lrn-rep]'))){if(el.getAttribute('aria-disabled')==='true')return;var p=el.dataset.lrnRep.split(':');lrnRepondre(+p[0],+p[1]);return}
  if((el=e.target.closest('[data-lrn-qz]'))){lrnQzAction(el.dataset.lrnQz,el);return}
  if((el=e.target.closest('[data-lrn-toc]'))){e.preventDefault();var s=document.getElementById(el.dataset.lrnToc);if(s){var y=s.getBoundingClientRect().top+window.scrollY-lrnHautBarre()-72;window.scrollTo({top:Math.max(0,y),behavior:dicoCalme()?'auto':'smooth'});s.setAttribute('tabindex','-1');setTimeout(function(){s.focus({preventScroll:true})},dicoCalme()?0:380)}return}
  if((el=e.target.closest('[data-lrn]'))){var a=el.dataset.lrn;
    if(a==='retour'){lrnFermerPage();return}
    if(a==='requiz'){LRN.lq=null;var l=LRN.page&&lrnLecon(LRN.page.id),s2=document.getElementById('lrn-qzl');if(l&&s2){s2.outerHTML=lrnQuizLeconHTML(l);var o=document.querySelector('#lrn-qzl .dc2-op');if(o)o.focus({preventScroll:true})}return}
  }
  dicoClic(e);
}
function lrnFocusTitre(sec){var t=sec.querySelector('h2');if(t){t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}}
function lrnCascade(){var h=document.getElementById('lrn-t-'+LRN.onglet);if(!h||dicoCalme())return;h.classList.remove('lrn-casc');void h.offsetWidth;h.classList.add('lrn-casc');clearTimeout(LRN._ca);LRN._ca=setTimeout(function(){h.classList.remove('lrn-casc')},1200)}
function lrnPas(n){
  var P=LRN.page;if(!P||P.t!=='lecon')return;var l=lrnLecon(P.id);if(!l)return;
  var V=lrnVoisines(l,P.par),c=n<0?V.prec:V.suiv;if(!c)return;
  lrnOuvrir(c.i,{par:P.par,dePc:P.dePc});
}
function lrnTouche(e){
  var t=e.target;
  // Les onglets : ← → Début Fin, le focus suit et l'onglet s'ouvre.
  if(t.closest&&t.closest('.lrn-tabs')&&/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)){
    e.preventDefault();var i=LRN_ONGLETS.map(function(o){return o[0]}).indexOf(LRN.onglet),n=LRN_ONGLETS.length;
    i=e.key==='Home'?0:e.key==='End'?n-1:(i+(e.key==='ArrowRight'?1:-1)+n)%n;lrnOnglet(LRN_ONGLETS[i][0],{focus:true});return}
  // Le niveau : un groupe radio.
  if(t.closest&&t.closest('.lrn-seg')&&/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)){
    e.preventDefault();var j=LRN.niv;j=e.key==='Home'?0:e.key==='End'?3:(j+(e.key==='ArrowRight'?1:-1)+4)%4;LRN.niv=j;lrnOngletRendre();var b=document.querySelector('#lrn-t-biblio [data-lrn-niv="'+j+'"]');if(b)b.focus();return}
  // Les quiz : 1 à 4 (ou A à D) répondent.
  if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT|TEXTAREA/.test(t.tagName)){
    var m={'1':0,'2':1,'3':2,'4':3,a:0,b:1,c:2,d:3}[String(e.key).toLowerCase()];
    if(m!=null&&t.closest('#lrn-qz')&&LRN.qz&&!LRN.qz.fini){var q=LRN.qz.qs[LRN.qz.i];if(q&&q.rep==null&&m<q.ops.length){e.preventDefault();lrnQzRepondre(m);return}}
    if(m!=null&&t.closest('.lrn-qq')){var g=t.closest('.lrn-qq'),bs=g.querySelectorAll('[data-lrn-rep]');if(bs[m]&&bs[m].getAttribute('aria-disabled')!=='true'){e.preventDefault();var p=bs[m].dataset.lrnRep.split(':');lrnRepondre(+p[0],+p[1]);return}}
    // Une leçon : ← → passent à la voisine.
    if(LRN.page&&LRN.page.t==='lecon'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!t.closest('.lrn-tabs,.lrn-seg,.dc2-ops,.lrn-qq-o')){e.preventDefault();lrnPas(e.key==='ArrowLeft'?-1:1);return}
  }
  dicoToucheHote(e);
}
/* Échap : la fiche d'un terme se ferme d'abord (son propre écouteur), puis la liste de la recherche, puis la page ouverte. */
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||e.defaultPrevented||typeof currentView==='undefined'||currentView!=='learning')return;
  if(document.querySelector('.jda-ov')||document.querySelector('#dc2-fiche.on')||document.querySelector('.jdk.on,.v2-aide.on'))return;
  var r=document.getElementById('lrn-res');if(r&&!r.hidden){e.preventDefault();lrnResFermer();return}
  if(LRN.page&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){e.preventDefault();lrnFermerPage()}
});
/* Un autre appareil écrit le document du membre : l'app redessine la vue ouverte (jdSyncVue). Une page ouverte (une leçon,
   un parcours) reste ouverte, seul son état suit ; les onglets se redessinent sans rejouer leur arrivée. */
(function(){
  var js=window.jdSyncVue;
  if(typeof js!=='function'||js._lrn)return;
  var w=function(){
    if(typeof currentView==='undefined'||currentView!=='learning')return js.apply(this,arguments);
    if(LRN.page){if(LRN.page.t==='lecon')lrnEtatMaj(LRN.page.id);try{if(typeof profilMajHud==='function')profilMajHud()}catch(e){}return}
    LRN._garde=1;LRN._sync=1;try{return js.apply(this,arguments)}finally{LRN._garde=0;LRN._sync=0}
  };
  w._lrn=1;window.jdSyncVue=w;
})();
/* Une autre vue : la page ouverte se range ; « dico » (un ancien lien) ouvre l'onglet Dictionnaire ; le menu « Learning »
   ramène toujours aux onglets. */
(function(){
  var sw=window.switchView;
  if(typeof sw!=='function'||sw._lrn)return;
  var w=function(v){
    if(v==='dico'){LRN.onglet='dico';LRN.page=null;lrnObsStop()}
    else if(v==='learning'){if(!LRN._garde){LRN.page=null;lrnObsStop()}}
    else{lrnResFermer();lrnObsStop()}
    return sw.apply(this,arguments);
  };
  w._lrn=1;window.switchView=w;
})();
