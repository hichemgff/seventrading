/* ══════════════════════════════════════════════════════════════════
   LA BIBLIOTHÈQUE DU MODE TRADING (biblio.js, après trading.js et assistant.js)
   Le bouton « Bibliothèque » de la barre de la salle ouvre un grand panneau maison (#mt-bib, plein écran au
   téléphone) : une recherche, les catégories en rail, une carte par élément avec son aperçu vivant (une vraie
   mini-courbe), une phrase qui dit à quoi il sert pour un trader de futures (le NQ d'abord), « Ajouter » et
   « Déjà dans ta salle ». Un élément ajouté devient un bloc de la grille comme les autres (déplaçable,
   redimensionnable, masquable, retirable) ; le même peut être ajouté plusieurs fois avec d'autres réglages
   (unité de temps, période, style, symbole, vue). Les instances et leurs réglages vivent dans jd-mt (pref.biblio), leur
   place dans la disposition de chaque format.
   Couleurs : chaque catégorie a sa couleur d'identité, reprise du bloc fixe le plus proche de sens (MT_CATS) ;
   l'icône de l'élément le distingue. Les graphiques : Lightweight Charts (sgLib, déjà chargé pour la séance),
   sinon une courbe SVG maison ; réticule, valeur au survol, dernier cours et variation, Geist, chiffres alignés, aucun
   or ; vert / rouge pleins pour un prix seulement, une série macro en neutre. Un graphique de prix (un actif, un
   rendement, la performance relative) se règle à l'unité de temps d'une bougie — 5 min, 15 min, 1 h, 4 h, Jour,
   Semaine (r.u, mtUniRail) — : il s'ouvre sur ses dernières bougies et on remonte le temps en le faisant glisser (la
   molette fait toujours défiler la salle) ; ce qui se lit en séances (la corrélation, les pentes, les séries macro)
   garde ses périodes.
   Données : api/serie.js (Yahoo), api/macro.js (BLS, BEA, Fed, Census, DOL, Michigan, CBOE, CNN),
   api/marche.js (le Nasdaq 100 de Nasdaq), api/taux.js (obligations, historique du Trésor, Fed). Une source
   muette ne casse jamais un bloc : il dit « Source indisponible » et l'heure du dernier relevé.
   ══════════════════════════════════════════════════════════════════ */
var MTB={ouvert:false,cat:'tout',sous:'',q:'',retour:null,ajoutes:[],obs:null,regl:null,msg:'',
  serie:{},spark:{},macro:{},ndx:{d:null,err:false,t:0,enCours:false},res100:{d:null,err:false,t:0,enCours:false},
  file:{},fileM:[],minuteur:null,fileT:null};
Object.assign(MT_ICO,{
  chandelier:'<path d="M7 3v3M7 15v6M17 3v6M17 17v4"/><rect x="5" y="6" width="4" height="9" rx="1"/><rect x="15" y="9" width="4" height="8" rx="1"/>',
  courbe:'<path d="M3 18c3-1 4-6 7-7s5 1 7-3 3-4 4-4"/><path d="M3 21h18" opacity=".45"/>',
  pente:'<path d="M3 17l6-5 4 3 8-8"/><path d="M15 7h6v6"/>',
  escalier:'<path d="M3 19h4v-4h4v-4h4V7h6"/><circle cx="5" cy="19" r="1.4"/><circle cx="21" cy="7" r="1.4"/>',
  balance:'<path d="M12 4v16M6 20h12M5 8h14"/><path d="M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z"/>',
  jauge:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.4"/>',
  panier:'<path d="M3 7h18l-2 11H5z"/><path d="M8 7l3-4M16 7l-3-4"/><path d="M9 11v4M15 11v4"/>',
  personnes:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.4A5 5 0 0 1 21 19"/>',
  usine:'<path d="M3 20V10l5 3V10l5 3V5h4l1 15z"/><path d="M3 20h18"/>',
  maison:'<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  humeur:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 1.8 5.2 1.8 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
  fleches:'<path d="M7 20V5M3 9l4-4 4 4"/><path d="M17 4v15M13 15l4 4 4-4"/>',
  barres:'<path d="M5 20v-6M10 20V8M15 20v-9M20 20V5"/>',
  baril:'<ellipse cx="12" cy="5" rx="6" ry="2.2"/><path d="M6 5v14c0 1.2 2.7 2.2 6 2.2s6-1 6-2.2V5"/><path d="M6 10c0 1.2 2.7 2.2 6 2.2s6-1 6-2.2"/>',
  lingot:'<path d="M3 17l3-8h12l3 8z"/><path d="M8 9l1.5-4h5L16 9"/>',
  flamme:'<path d="M12 21c4 0 6-2.7 6-6 0-4-3-6-4-9-1.5 2-2 3.5-2.5 5C10 9.5 9 8.5 8.5 7 7 9 6 11.4 6 15c0 3.3 2 6 6 6z"/>',
  devise:'<circle cx="12" cy="12" r="9"/><path d="M15 8.5c-.6-1-1.7-1.5-3-1.5-1.9 0-3 1-3 2.4 0 3.2 6 1.8 6 5 0 1.5-1.3 2.6-3 2.6-1.4 0-2.6-.6-3.2-1.7M12 5.5v13"/>',
  crypto:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 3v18M4 7.5l8 4.5 8-4.5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  relatif:'<path d="M3 17l5-5 4 3 9-9"/><path d="M3 13l5-2 4 1 9-4" opacity=".5"/>',
  correl:'<circle cx="7" cy="16" r="1.6"/><circle cx="11" cy="12" r="1.6"/><circle cx="15" cy="10" r="1.6"/><circle cx="18" cy="6" r="1.6"/><path d="M4 20L20 4" opacity=".45"/>',
  loupe:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  liste:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.3"/><circle cx="4.5" cy="12" r="1.3"/><circle cx="4.5" cy="18" r="1.3"/>',
  outil:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7 7.3 20l5.2-5.2a4 4 0 0 0 5-5.3l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  puce:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'
});

/* ── Les catégories : une couleur d'identité chacune, reprise du bloc fixe le plus proche de sens ──
   Indices US = l'azur des niveaux (le prix du NQ) ; Taux = le sépia des obligations ; La Fed = le framboise de la
   Fed ; Volatilité et sentiment = le rose du mouvement attendu (la volatilité implicite) ; Macro US = le violet du
   chrono des news (les annonces) ; Actions et secteurs = le bleu des poids lourds ; Matières premières = l'orange du
   fil (l'énergie, le pétrole qui fait les titres) ; Devises = l'argent du briefing (l'argent, la monnaie) ; Crypto =
   le magenta électrique ; Monde = l'acier de la carte ; Outils = la lavande de la discipline (la méthode). */
var MT_CATS=[
  {id:'indices',nom:'Indices US',c:'#74B2F8',cp:42,i:'niveaux'},
  {id:'taux',nom:'Taux',c:'#9E7E60',cp:60,i:'obligation'},
  {id:'fed',nom:'La Fed',c:'#A96A82',cp:68,i:'banque'},
  {id:'vol',nom:'Volatilité et sentiment',c:'#FDBDD7',cp:33,i:'vague'},
  {id:'macro',nom:'Macro US',c:'#A852F1',cp:68,i:'agenda',sous:[['inflation','Inflation'],['emploi','Emploi'],['croissance','Croissance'],['immobilier','Immobilier'],['confiance','Confiance']]},
  {id:'actions',nom:'Actions et secteurs',c:'#4F76E2',cp:68,i:'lourds'},
  {id:'mp',nom:'Matières premières',c:'#F87103',cp:52,i:'baril'},
  {id:'devises',nom:'Devises',c:'#DCDFE5',cp:30,i:'devise'},
  {id:'crypto',nom:'Crypto',c:'#FD6CD4',cp:47,i:'crypto'},
  {id:'monde',nom:'Monde',c:'#8990A3',cp:54,i:'globe'},
  {id:'outils',nom:'Outils et comparaisons',c:'#C2B5FD',cp:37,i:'outil'}
];
function mtCat(id){return MT_CATS.filter(function(c){return c.id===id})[0]||MT_CATS[0]}

/* ── Le catalogue ──
   type : actif (un graphique de prix ou d'indice), rendement, courbe, pente, fedproba, fedtraj, macro, pc, fg, terme,
   ndxmv, ndxlg, res100, secteurs, monde, relatif, correl, liste. prix:true = un prix (vert / rouge pleins) ; sinon une
   série neutre. dec = décimales. ph = à quoi ça sert, en une phrase (jamais un conseil d'achat ou de vente). */
var MT_BIB=[];
function mtBibDef(cat,sg,L){L.forEach(function(e){e.cat=cat;if(sg)e.sg=sg;MT_BIB.push(e)})}
mtBibDef('indices','',[
  {id:'nq',t:'Le future Nasdaq 100 (NQ)',s:'NQ=F · contrat continu',type:'actif',sym:'NQ=F',prix:true,i:'chandelier',dec:2,q:'nq mnq nasdaq future',ph:'Le contrat que tu trades, de la bougie de 5 minutes à celle de la semaine, en ligne ou en bougies.'},
  {id:'es',t:'Le future S&P 500 (ES)',s:'ES=F · contrat continu',type:'actif',sym:'ES=F',prix:true,i:'chandelier',dec:2,q:'es mes sp500 spx',ph:'Le grand frère du NQ : quand l’ES et le NQ divergent, le mouvement est souvent moins solide.'},
  {id:'ym',t:'Le future Dow Jones (YM)',s:'YM=F · contrat continu',type:'actif',sym:'YM=F',prix:true,i:'chandelier',dec:0,q:'ym mym dow',ph:'Les valeurs industrielles : un Dow qui monte seul, c’est souvent une rotation hors de la tech.'},
  {id:'rty',t:'Le future Russell 2000 (RTY)',s:'RTY=F · contrat continu',type:'actif',sym:'RTY=F',prix:true,i:'chandelier',dec:1,q:'rty m2k russell petites',ph:'Les petites capitalisations, très sensibles aux taux : un bon thermomètre de l’appétit pour le risque.'},
  {id:'ndx',t:'L’indice Nasdaq 100',s:'^NDX · l’indice au comptant',type:'actif',sym:'^NDX',prix:true,i:'niveaux',dec:2,q:'ndx nasdaq indice comptant cash',ph:'L’indice lui-même, pendant les heures de Wall Street : l’écart avec le future, c’est la base.'},
  {id:'spx',t:'L’indice S&P 500',s:'^GSPC · l’indice au comptant',type:'actif',sym:'^GSPC',prix:true,i:'niveaux',dec:2,q:'spx sp500 gspc indice',ph:'La référence de Wall Street, au comptant, pour lire la séance américaine.'},
  {id:'dji',t:'L’indice Dow Jones',s:'^DJI · l’indice au comptant',type:'actif',sym:'^DJI',prix:true,i:'niveaux',dec:0,q:'dow dji indice',ph:'Trente grandes valeurs américaines : le titre que tout le monde cite.'},
  {id:'rut',t:'L’indice Russell 2000',s:'^RUT · l’indice au comptant',type:'actif',sym:'^RUT',prix:true,i:'niveaux',dec:2,q:'russell rut indice petites',ph:'Les 2 000 petites valeurs : quand elles décrochent, le marché devient défensif.'}
]);
mtBibDef('taux','',[
  {id:'r3m',t:'Le rendement à 3 mois',s:'US 3M · bon du Trésor',type:'rendement',k:'3m',i:'obligation',q:'3 mois bill tbill court',ph:'Le taux du très court terme, collé aux attentes sur la Fed des prochains mois.'},
  {id:'r2',t:'Le rendement à 2 ans',s:'US 2Y · Trésor américain',type:'rendement',k:'2',i:'obligation',q:'2 ans 2y',ph:'Le plus sensible à la Fed : il bouge le premier quand une annonce change les attentes de baisse ou de hausse.'},
  {id:'r5',t:'Le rendement à 5 ans',s:'US 5Y · Trésor américain',type:'rendement',k:'5',i:'obligation',q:'5 ans 5y',ph:'Le milieu de la courbe : il relie la politique de la Fed et la croissance attendue.'},
  {id:'r10',t:'Le rendement à 10 ans',s:'US 10Y · Trésor américain',type:'rendement',k:'10',i:'obligation',q:'10 ans 10y tnx',ph:'Le taux qui pèse le plus sur le Nasdaq : quand il monte vite, les valeurs de croissance souffrent souvent.'},
  {id:'r30',t:'Le rendement à 30 ans',s:'US 30Y · Trésor américain',type:'rendement',k:'30',i:'obligation',q:'30 ans 30y tyx long',ph:'Le très long terme : l’inflation et la dette que le marché anticipe sur une génération.'},
  {id:'courbe',t:'La courbe des taux',s:'De 3 mois à 30 ans · aujourd’hui, il y a un mois, un an',type:'courbe',i:'courbe',q:'courbe inversion yield curve',ph:'Toute la courbe d’un coup d’œil : une courbe inversée a souvent précédé les ralentissements.'},
  {id:'p210',t:'La pente 2 – 10 ans',s:'10 ans − 2 ans, en points de base',type:'pente',a:'2',b:'10',i:'pente',q:'pente 2s10s spread inversion',ph:'L’écart le plus suivi : sous zéro, la courbe est inversée ; sa remontée rapide accompagne souvent la tension.'},
  {id:'p1030',t:'La pente 10 – 30 ans',s:'30 ans − 10 ans, en points de base',type:'pente',a:'10',b:'30',i:'pente',q:'pente 10s30s spread',ph:'Le bout long de la courbe : il dit si le marché réclame une prime pour prêter très longtemps.'},
  {id:'p3m10',t:'La pente 3 mois – 10 ans',s:'10 ans − 3 mois, en points de base',type:'pente',a:'3m',b:'10',i:'pente',q:'pente 3m10y spread fed',ph:'L’écart que suit la Fed de New York pour lire le risque de récession.'},
  {id:'zn',t:'Le future 10 ans (ZN)',s:'ZN=F · T-Note 10 ans',type:'actif',sym:'ZN=F',prix:true,i:'chandelier',dec:3,q:'zn tnote future obligation',ph:'Le prix de l’obligation à 10 ans : il baisse quand le taux monte. Il se traite presque 24 h sur 24.'},
  {id:'zb',t:'Le future 30 ans (ZB)',s:'ZB=F · T-Bond',type:'actif',sym:'ZB=F',prix:true,i:'chandelier',dec:3,q:'zb tbond future obligation',ph:'Le prix de l’obligation longue : très sensible aux chiffres d’inflation.'},
  {id:'zt',t:'Le future 2 ans (ZT)',s:'ZT=F · T-Note 2 ans',type:'actif',sym:'ZT=F',prix:true,i:'chandelier',dec:3,q:'zt future 2 ans',ph:'Le prix du 2 ans, l’échéance qui réagit le plus vite à la Fed.'},
  {id:'zf',t:'Le future 5 ans (ZF)',s:'ZF=F · T-Note 5 ans',type:'actif',sym:'ZF=F',prix:true,i:'chandelier',dec:3,q:'zf future 5 ans',ph:'Le prix du 5 ans : le cœur de la courbe, très traité autour des annonces.'},
  {id:'tlt',t:'Les obligations longues (TLT)',s:'TLT · ETF Trésor 20 ans et plus',type:'actif',sym:'TLT',prix:true,i:'obligation',dec:2,q:'tlt etf obligations',ph:'Les obligations de plus de 20 ans en un ETF : leur rebond va souvent avec une détente des taux.'}
]);
mtBibDef('fed','',[
  {id:'fedproba',t:'La prochaine réunion de la Fed',s:'Probabilités d’après les contrats fed funds',type:'fedproba',i:'banque',q:'fed fomc fedwatch probabilite baisse hausse',ph:'Baisse, statu quo ou hausse : ce que les contrats fed funds disent de la prochaine décision (méthode FedWatch).'},
  {id:'fedtraj',t:'La trajectoire attendue des taux',s:'Réunion par réunion, d’après les contrats fed funds',type:'fedtraj',i:'escalier',q:'fed trajectoire dot plot fedwatch',ph:'Le taux attendu après chaque réunion : combien de baisses ou de hausses le marché a déjà dans les prix.'},
  {id:'effr',t:'Le taux effectif des fed funds',s:'EFFR · Fed de New York, chaque jour',type:'macro',mac:'effr',i:'banque',q:'effr fed funds taux directeur',ph:'Le taux auquel les banques se prêtent au jour le jour, dans la fourchette de la Fed.'},
  {id:'bilan',t:'Le bilan de la Fed',s:'Total de l’actif · chaque jeudi',type:'macro',mac:'bilan',i:'banque',q:'bilan fed qt qe liquidite balance sheet',ph:'Les liquidités que la Fed injecte ou retire : un bilan qui fond, c’est moins d’argent dans le système.'},
  {id:'m2',t:'La masse monétaire M2',s:'M2 · Fed, chaque mois',type:'macro',mac:'m2',i:'devise',q:'m2 masse monetaire liquidite',ph:'L’argent en circulation : sa croissance accompagne souvent les marchés haussiers.'}
]);
mtBibDef('vol','',[
  {id:'vix',t:'Le VIX',s:'^VIX · volatilité implicite du S&P 500',type:'actif',sym:'^VIX',i:'vague',dec:2,q:'vix peur volatilite',ph:'La peur du marché sur 30 jours : un VIX qui bondit élargit les mouvements du NQ.'},
  {id:'vxn',t:'Le VXN',s:'^VXN · volatilité implicite du Nasdaq 100',type:'actif',sym:'^VXN',i:'vague',dec:2,q:'vxn volatilite nasdaq',ph:'Le VIX du Nasdaq : il donne l’amplitude attendue du NQ (le bloc « mouvement attendu » s’en sert).'},
  {id:'vvix',t:'Le VVIX',s:'^VVIX · la volatilité du VIX',type:'actif',sym:'^VVIX',i:'vague',dec:2,q:'vvix',ph:'La nervosité sur la peur elle-même : un VVIX qui grimpe annonce souvent des secousses.'},
  {id:'vix9d',t:'Le VIX à 9 jours',s:'^VIX9D · la volatilité à très court terme',type:'actif',sym:'^VIX9D',i:'vague',dec:2,q:'vix9d court terme',ph:'La peur de la semaine qui vient : au-dessus du VIX, le marché craint un événement proche.'},
  {id:'vix3m',t:'Le VIX à 3 mois',s:'^VIX3M · la volatilité sur trois mois',type:'actif',sym:'^VIX3M',i:'vague',dec:2,q:'vix3m',ph:'La peur à trois mois : sous le VIX, le stress est concentré sur le court terme.'},
  {id:'vix1d',t:'Le VIX à 1 jour',s:'^VIX1D · la volatilité de la séance',type:'actif',sym:'^VIX1D',i:'vague',dec:2,q:'vix1d jour 0dte',ph:'Ce que les options du jour attendent de la séance : utile les jours d’annonce.'},
  {id:'terme',t:'La structure par terme du VIX',s:'1 jour, 9 jours, 30 jours, 3 mois, 6 mois, 1 an',type:'terme',i:'escalier',q:'structure terme contango backwardation vix',ph:'Normalement la courbe monte (contango) ; quand le court terme passe au-dessus, le marché est sous tension.'},
  {id:'skew',t:'Le SKEW',s:'^SKEW · la peur d’un krach',type:'actif',sym:'^SKEW',i:'vague',dec:1,q:'skew queue krach',ph:'Combien coûte l’assurance contre une chute brutale : haut, les gros joueurs se couvrent.'},
  {id:'vxd',t:'La volatilité du Dow',s:'^VXD · volatilité implicite du Dow',type:'actif',sym:'^VXD',i:'vague',dec:2,q:'vxd dow volatilite',ph:'La peur sur les grandes valeurs industrielles.'},
  {id:'ovx',t:'La volatilité du pétrole',s:'^OVX · volatilité implicite du brut',type:'actif',sym:'^OVX',i:'vague',dec:2,q:'ovx petrole volatilite',ph:'Quand le pétrole s’agite, l’inflation attendue et les taux suivent souvent.'},
  {id:'gvz',t:'La volatilité de l’or',s:'^GVZ · volatilité implicite de l’or',type:'actif',sym:'^GVZ',i:'vague',dec:2,q:'gvz or volatilite',ph:'La nervosité sur la valeur refuge.'},
  {id:'pc',t:'Le ratio put / call',s:'CBOE · chaque séance',type:'pc',mac:'pc',i:'balance',q:'put call ratio options sentiment cboe',ph:'Plus de puts que de calls : la prudence domine. Les extrêmes accompagnent souvent les retournements.'},
  {id:'fg',t:'Peur et avidité',s:'L’indice de CNN, de 0 à 100',type:'fg',mac:'fg',i:'jauge',q:'fear greed peur avidite sentiment cnn',ph:'Sept mesures du sentiment en une seule : la peur extrême et l’avidité extrême durent rarement.'},
  {id:'hyg',t:'Le crédit à haut rendement (HYG)',s:'HYG · ETF d’obligations à risque',type:'actif',sym:'HYG',prix:true,i:'obligation',dec:2,q:'hyg credit junk high yield',ph:'Quand le crédit risqué décroche avant les actions, c’est souvent un signal de prudence.'}
]);
mtBibDef('macro','inflation',[
  {id:'cpi',t:'L’inflation (CPI)',s:'BLS · prix à la consommation',type:'macro',mac:'cpi',i:'panier',ff:/^CPI m\/m/i,q:'cpi inflation prix consommation',ph:'L’annonce qui fait le plus bouger le Nasdaq : plus chaude que prévu, les taux montent et la tech souffre souvent.'},
  {id:'cpic',t:'L’inflation sous-jacente (Core CPI)',s:'BLS · hors énergie et alimentation',type:'macro',mac:'cpic',i:'panier',ff:/^Core CPI m\/m/i,q:'core cpi sous jacente',ph:'Ce que la Fed regarde vraiment : le chiffre « core » pèse souvent plus que le chiffre total.'},
  {id:'ppi',t:'Les prix à la production (PPI)',s:'BLS · demande finale',type:'macro',mac:'ppi',i:'panier',ff:/^PPI m\/m/i,q:'ppi production prix',ph:'Les prix payés par les entreprises : ils annoncent parfois l’inflation des mois suivants.'},
  {id:'ppic',t:'Le PPI sous-jacent',s:'BLS · hors alimentation, énergie et commerce',type:'macro',mac:'ppic',i:'panier',ff:/^Core PPI m\/m/i,q:'core ppi',ph:'La tendance de fond des prix à la production.'},
  {id:'pce',t:'L’inflation PCE',s:'BEA · prix des dépenses de consommation',type:'macro',mac:'pce',i:'panier',ff:/^PCE Price Index/i,q:'pce inflation fed',ph:'La mesure d’inflation que la Fed vise (2 % par an).'},
  {id:'pcec',t:'Le PCE sous-jacent',s:'BEA · hors alimentation et énergie',type:'macro',mac:'pcec',i:'panier',ff:/^Core PCE Price Index/i,q:'core pce fed',ph:'L’indicateur préféré de la Fed : il guide ses décisions plus que le CPI.'},
  {id:'imp',t:'Les prix à l’importation',s:'BLS · tous les produits importés',type:'macro',mac:'imp',i:'panier',ff:/Import Prices/i,q:'import prix importation',ph:'L’inflation venue de l’étranger, sensible au dollar et au pétrole.'}
]);
mtBibDef('macro','emploi',[
  {id:'nfp',t:'Les emplois non agricoles (NFP)',s:'BLS · créations d’emplois du mois',type:'macro',mac:'nfp',i:'personnes',ff:/^Non-Farm Employment Change/i,q:'nfp emploi payrolls',ph:'Le premier vendredi du mois : l’annonce qui fait les plus grands écarts de la séance.'},
  {id:'chomage',t:'Le taux de chômage',s:'BLS · en % de la population active',type:'macro',mac:'chomage',i:'personnes',ff:/^Unemployment Rate/i,q:'chomage unemployment',ph:'Une hausse rapide du chômage rapproche souvent des baisses de taux de la Fed.'},
  {id:'salaires',t:'Le salaire horaire moyen',s:'BLS · secteur privé',type:'macro',mac:'salaires',i:'personnes',ff:/^Average Hourly Earnings/i,q:'salaires earnings',ph:'Des salaires qui accélèrent nourrissent l’inflation des services.'},
  {id:'inscrits',t:'Les inscriptions au chômage',s:'Département du Travail · chaque jeudi',type:'macro',mac:'inscrits',i:'personnes',ff:/^Unemployment Claims/i,q:'claims inscriptions chomage jeudi',ph:'Chaque jeudi à 14:30 : le pouls le plus frais du marché du travail.'},
  {id:'inscritsc',t:'Les inscriptions continues',s:'Département du Travail · chômeurs indemnisés',type:'macro',mac:'inscritsc',i:'personnes',ff:/^Continuing Claims/i,q:'continuing claims',ph:'Combien restent au chômage : leur hausse dit qu’il devient plus dur de retrouver un emploi.'},
  {id:'jolts',t:'Les offres d’emploi (JOLTS)',s:'BLS · postes à pourvoir',type:'macro',mac:'jolts',i:'personnes',ff:/^JOLTS/i,q:'jolts offres emploi',ph:'Le nombre de postes à pourvoir : un marché du travail tendu ou qui se détend.'},
  {id:'particip',t:'Le taux de participation',s:'BLS · population active',type:'macro',mac:'particip',i:'personnes',q:'participation population active',ph:'La part des Américains qui travaillent ou cherchent : elle éclaire le taux de chômage.'}
]);
mtBibDef('macro','croissance',[
  {id:'pib',t:'La croissance (PIB)',s:'BEA · en rythme annuel, chaque trimestre',type:'macro',mac:'pib',i:'usine',ff:/GDP q\/q/i,q:'pib gdp croissance',ph:'La santé de l’économie américaine, trimestre par trimestre.'},
  {id:'ventes',t:'Les ventes au détail',s:'Census · commerce et restauration',type:'macro',mac:'ventes',i:'panier',ff:/^Retail Sales m\/m/i,q:'retail sales ventes consommation',ph:'La consommation, deux tiers de l’économie : une surprise ici bouge vite les taux et le NQ.'},
  {id:'ventesx',t:'Les ventes au détail hors automobile',s:'Census · le cœur de la consommation',type:'macro',mac:'ventesx',i:'panier',ff:/^Core Retail Sales/i,q:'core retail sales',ph:'Les ventes sans les voitures, plus stables : la tendance de fond.'},
  {id:'ip',t:'La production industrielle',s:'Fed · indice',type:'macro',mac:'ip',i:'usine',ff:/^Industrial Production/i,q:'production industrielle',ph:'Usines, mines, énergie : l’activité réelle de l’industrie.'},
  {id:'capu',t:'L’utilisation des capacités',s:'Fed · en % des capacités',type:'macro',mac:'capu',i:'usine',ff:/^Capacity Utilization/i,q:'capacite utilisation',ph:'Une industrie qui tourne à plein pousse les prix à la hausse.'},
  {id:'revenu',t:'Le revenu des ménages',s:'BEA · revenu personnel',type:'macro',mac:'revenu',i:'devise',ff:/^Personal Income/i,q:'revenu personnel income',ph:'Ce que gagnent les ménages : le carburant de la consommation.'},
  {id:'conso',t:'Les dépenses des ménages',s:'BEA · dépenses de consommation',type:'macro',mac:'conso',i:'panier',ff:/^Personal Spending/i,q:'depenses spending consommation',ph:'Ce que dépensent les ménages, publié avec le PCE.'},
  {id:'epargne',t:'Le taux d’épargne',s:'BEA · en % du revenu disponible',type:'macro',mac:'epargne',i:'devise',q:'epargne saving',ph:'Une épargne basse laisse peu de marge à la consommation.'}
]);
mtBibDef('macro','immobilier',[
  {id:'mises',t:'Les mises en chantier',s:'Census · logements commencés, en rythme annuel',type:'macro',mac:'mises',i:'maison',ff:/^Housing Starts/i,q:'housing starts logement',ph:'Le secteur le plus sensible aux taux : il ralentit le premier quand le crédit coûte cher.'},
  {id:'permis',t:'Les permis de construire',s:'Census · en rythme annuel',type:'macro',mac:'permis',i:'maison',ff:/^Building Permits/i,q:'permis building permits',ph:'Les chantiers de demain : un indicateur avancé de l’immobilier.'},
  {id:'neufs',t:'Les ventes de logements neufs',s:'Census · en rythme annuel',type:'macro',mac:'neufs',i:'maison',ff:/^New Home Sales/i,q:'new home sales ventes logement',ph:'La demande de logements neufs, très liée au taux des crédits immobiliers.'},
  {id:'prixneufs',t:'Le prix médian des logements neufs',s:'Census · en dollars',type:'macro',mac:'prixneufs',i:'maison',q:'prix logement median',ph:'Le prix d’une maison neuve : ses baisses disent que les acheteurs se raréfient.'}
]);
mtBibDef('macro','confiance',[
  {id:'michigan',t:'Le moral des ménages (Michigan)',s:'Université du Michigan · chaque mois',type:'macro',mac:'michigan',i:'humeur',ff:/UoM Consumer Sentiment/i,q:'michigan sentiment confiance consommateurs',ph:'Le moral des ménages : il annonce souvent leurs dépenses des mois suivants.'},
  {id:'empire',t:'L’industrie de New York (Empire State)',s:'Fed de New York · conditions générales',type:'macro',mac:'empire',i:'usine',ff:/^Empire State Manufacturing/i,q:'empire state industrie enquete ism',ph:'La première enquête industrielle du mois : au-dessus de zéro, l’activité s’améliore.'}
]);
mtBibDef('actions','',[
  {id:'nvda',t:'Nvidia',s:'NVDA · le poids lourd n° 1 du Nasdaq',type:'actif',sym:'NVDA',prix:true,i:'puce',dec:2,q:'nvidia nvda ia',ph:'Près d’un dixième du Nasdaq 100 : ses gros mouvements entraînent le NQ.'},
  {id:'msft',t:'Microsoft',s:'MSFT · poids lourd du Nasdaq',type:'actif',sym:'MSFT',prix:true,i:'lourds',dec:2,q:'microsoft msft',ph:'Un pilier du Nasdaq, très suivi les soirs de résultats.'},
  {id:'aapl',t:'Apple',s:'AAPL · poids lourd du Nasdaq',type:'actif',sym:'AAPL',prix:true,i:'lourds',dec:2,q:'apple aapl iphone',ph:'Le plus gros poids des indices : sa tenue pèse sur toute la séance.'},
  {id:'amzn',t:'Amazon',s:'AMZN · poids lourd du Nasdaq',type:'actif',sym:'AMZN',prix:true,i:'lourds',dec:2,q:'amazon amzn',ph:'La consommation et le cloud dans une seule action.'},
  {id:'meta',t:'Meta',s:'META · poids lourd du Nasdaq',type:'actif',sym:'META',prix:true,i:'lourds',dec:2,q:'meta facebook',ph:'La publicité en ligne : un baromètre de la santé des annonceurs.'},
  {id:'googl',t:'Alphabet',s:'GOOGL · poids lourd du Nasdaq',type:'actif',sym:'GOOGL',prix:true,i:'lourds',dec:2,q:'google alphabet googl',ph:'La recherche et le cloud : un des moteurs du Nasdaq.'},
  {id:'avgo',t:'Broadcom',s:'AVGO · poids lourd du Nasdaq',type:'actif',sym:'AVGO',prix:true,i:'puce',dec:2,q:'broadcom avgo puces',ph:'Les puces de réseau et de l’IA : il suit souvent Nvidia.'},
  {id:'tsla',t:'Tesla',s:'TSLA · poids lourd du Nasdaq',type:'actif',sym:'TSLA',prix:true,i:'lourds',dec:2,q:'tesla tsla',ph:'La valeur la plus volatile des poids lourds.'},
  {id:'ndxmv',t:'Les plus fortes hausses et baisses',s:'Le Nasdaq 100 du jour',type:'ndxmv',i:'fleches',q:'movers hausses baisses top flop',ph:'Qui tire l’indice vers le haut, qui le retient : les dix plus fortes variations du jour.'},
  {id:'ndxlg',t:'La largeur du Nasdaq 100',s:'Combien de valeurs montent',type:'ndxlg',i:'barres',q:'largeur breadth hausse baisse',ph:'Un NQ qui monte avec peu de valeurs en hausse, c’est un mouvement porté par quelques géants.'},
  {id:'res100',t:'Les résultats à venir',s:'Le Nasdaq 100 · les dix prochaines séances',type:'res100',i:'agenda',q:'resultats earnings publications',ph:'Les publications des valeurs du Nasdaq 100 : avant l’ouverture ou après la clôture.'},
  {id:'sox',t:'Les semi-conducteurs (SOX)',s:'^SOX · indice PHLX',type:'actif',sym:'^SOX',prix:true,i:'puce',dec:2,q:'sox semi conducteurs puces',ph:'Le moteur du Nasdaq ces dernières années : le SOX prend souvent de l’avance sur le NQ.'},
  {id:'smh',t:'L’ETF semi-conducteurs (SMH)',s:'SMH · VanEck',type:'actif',sym:'SMH',prix:true,i:'puce',dec:2,q:'smh semi etf',ph:'Les semi-conducteurs en un ETF, coté pendant les heures de Wall Street.'},
  {id:'secteurs',t:'Les secteurs',s:'Les onze ETF sectoriels du S&P 500',type:'secteurs',i:'grille',q:'secteurs xlk xlf xle etf rotation',ph:'La rotation du jour : la tech mène-t-elle, ou l’argent part-il vers les secteurs défensifs ?'}
]);
mtBibDef('mp','',[
  {id:'cl',t:'Le pétrole WTI',s:'CL=F · brut américain',type:'actif',sym:'CL=F',prix:true,i:'baril',dec:2,q:'petrole wti oil brut cl',ph:'Un pétrole qui flambe nourrit l’inflation attendue, et les taux suivent.'},
  {id:'brent',t:'Le pétrole Brent',s:'BZ=F · brut de la mer du Nord',type:'actif',sym:'BZ=F',prix:true,i:'baril',dec:2,q:'brent petrole',ph:'La référence mondiale du pétrole.'},
  {id:'gc',t:'L’or',s:'GC=F · once d’or',type:'actif',sym:'GC=F',prix:true,i:'lingot',dec:1,q:'or gold gc',ph:'La valeur refuge : il monte souvent quand les taux réels baissent ou que la peur grimpe.'},
  {id:'si',t:'L’argent',s:'SI=F · once d’argent',type:'actif',sym:'SI=F',prix:true,i:'lingot',dec:3,q:'argent silver si',ph:'Métal précieux et industriel à la fois, plus nerveux que l’or.'},
  {id:'hg',t:'Le cuivre',s:'HG=F · livre de cuivre',type:'actif',sym:'HG=F',prix:true,i:'lingot',dec:3,q:'cuivre copper hg',ph:'« Docteur cuivre » : son prix suit la santé de l’industrie mondiale.'},
  {id:'ng',t:'Le gaz naturel',s:'NG=F · Henry Hub',type:'actif',sym:'NG=F',prix:true,i:'flamme',dec:3,q:'gaz naturel ng',ph:'L’énergie la plus volatile, très dépendante de la météo.'},
  {id:'pl',t:'Le platine',s:'PL=F · once de platine',type:'actif',sym:'PL=F',prix:true,i:'lingot',dec:1,q:'platine platinum',ph:'Un métal industriel rare, sensible à l’automobile.'}
]);
mtBibDef('devises','',[
  {id:'dxy',t:'Le dollar (DXY)',s:'DX-Y.NYB · face à six grandes devises',type:'actif',sym:'DX-Y.NYB',prix:true,i:'devise',dec:2,q:'dollar dxy usd',ph:'Un dollar fort pèse souvent sur les actions et les matières premières.'},
  {id:'eurusd',t:'L’euro en dollars',s:'EUR/USD',type:'actif',sym:'EURUSD=X',prix:true,i:'devise',dec:4,q:'eurusd euro',ph:'La paire la plus traitée au monde : elle bouge à l’inverse du dollar.'},
  {id:'usdjpy',t:'Le dollar en yens',s:'USD/JPY',type:'actif',sym:'JPY=X',prix:true,i:'devise',dec:3,q:'usdjpy yen japon carry',ph:'Un yen qui remonte brutalement a déjà fait chuter le Nasdaq (le « carry trade » qui se défait).'},
  {id:'gbpusd',t:'La livre en dollars',s:'GBP/USD',type:'actif',sym:'GBPUSD=X',prix:true,i:'devise',dec:4,q:'gbpusd livre sterling',ph:'La livre sterling face au dollar.'},
  {id:'usdchf',t:'Le dollar en francs suisses',s:'USD/CHF',type:'actif',sym:'CHF=X',prix:true,i:'devise',dec:4,q:'usdchf franc suisse refuge',ph:'Le franc suisse, une devise refuge quand le marché a peur.'},
  {id:'audusd',t:'Le dollar australien',s:'AUD/USD',type:'actif',sym:'AUDUSD=X',prix:true,i:'devise',dec:4,q:'audusd australie risque',ph:'Une devise liée à la Chine et aux matières premières : un baromètre du risque.'},
  {id:'usdcad',t:'Le dollar canadien',s:'USD/CAD',type:'actif',sym:'CAD=X',prix:true,i:'devise',dec:4,q:'usdcad canada',ph:'Le huard, lié au pétrole.'},
  {id:'usdcnh',t:'Le yuan',s:'USD/CNH · yuan offshore',type:'actif',sym:'CNH=X',prix:true,i:'devise',dec:4,q:'yuan cnh chine',ph:'La devise chinoise : ses à-coups accompagnent les tensions commerciales.'}
]);
mtBibDef('crypto','',[
  {id:'btc',t:'Le bitcoin',s:'BTC-USD · 24 h sur 24',type:'actif',sym:'BTC-USD',prix:true,i:'crypto',dec:0,q:'bitcoin btc crypto',ph:'Il trade le week-end : il donne parfois le ton de l’appétit pour le risque avant l’ouverture.'},
  {id:'eth',t:'L’ether',s:'ETH-USD · 24 h sur 24',type:'actif',sym:'ETH-USD',prix:true,i:'crypto',dec:2,q:'ether eth ethereum',ph:'La deuxième crypto, souvent plus nerveuse que le bitcoin.'},
  {id:'sol',t:'Solana',s:'SOL-USD · 24 h sur 24',type:'actif',sym:'SOL-USD',prix:true,i:'crypto',dec:2,q:'solana sol',ph:'Une crypto très spéculative : un thermomètre de l’euphorie.'}
]);
mtBibDef('monde','',[
  {id:'monde',t:'Le tour du monde',s:'Europe et Asie en un tableau',type:'monde',i:'globe',q:'monde europe asie indices',ph:'Avant l’ouverture américaine : ce qu’ont fait l’Asie cette nuit et l’Europe ce matin.'},
  {id:'stoxx',t:'L’Euro Stoxx 50',s:'^STOXX50E · zone euro',type:'actif',sym:'^STOXX50E',prix:true,i:'globe',dec:2,q:'stoxx europe',ph:'Les 50 plus grandes valeurs de la zone euro.'},
  {id:'dax',t:'Le DAX',s:'^GDAXI · Allemagne',type:'actif',sym:'^GDAXI',prix:true,i:'globe',dec:2,q:'dax allemagne',ph:'La bourse allemande, ouverte quand l’Amérique dort.'},
  {id:'cac',t:'Le CAC 40',s:'^FCHI · France',type:'actif',sym:'^FCHI',prix:true,i:'globe',dec:2,q:'cac france paris',ph:'La bourse de Paris.'},
  {id:'ftse',t:'Le FTSE 100',s:'^FTSE · Royaume-Uni',type:'actif',sym:'^FTSE',prix:true,i:'globe',dec:2,q:'ftse londres',ph:'Londres : beaucoup d’énergie et de mines.'},
  {id:'nikkei',t:'Le Nikkei 225',s:'^N225 · Japon',type:'actif',sym:'^N225',prix:true,i:'globe',dec:0,q:'nikkei japon',ph:'La nuit asiatique : une chute du Nikkei se retrouve souvent dans le NQ du matin.'},
  {id:'hsi',t:'Le Hang Seng',s:'^HSI · Hong Kong',type:'actif',sym:'^HSI',prix:true,i:'globe',dec:0,q:'hang seng hong kong chine',ph:'Les grandes valeurs chinoises cotées à Hong Kong.'},
  {id:'kospi',t:'Le Kospi',s:'^KS11 · Corée du Sud',type:'actif',sym:'^KS11',prix:true,i:'globe',dec:2,q:'kospi coree semi',ph:'La Corée et ses fabricants de puces : un écho asiatique du SOX.'},
  {id:'shanghai',t:'Shanghai',s:'000001.SS · Chine',type:'actif',sym:'000001.SS',prix:true,i:'globe',dec:2,q:'shanghai chine sse',ph:'La bourse de Chine continentale.'},
  {id:'taiwan',t:'Taïwan',s:'^TWII · TSMC en tête',type:'actif',sym:'^TWII',prix:true,i:'globe',dec:0,q:'taiwan twii tsmc',ph:'Dominée par TSMC, le fondeur des puces de Nvidia.'}
]);
mtBibDef('outils','',[
  {id:'relatif',t:'La performance relative',s:'NQ, ES, YM et RTY partent du même point',type:'relatif',i:'relatif',q:'relatif comparaison rebase performance base 100',ph:'Qui mène et qui traîne : les quatre indices partent du même point, la première bougie affichée.'},
  {id:'correl',t:'La corrélation glissante',s:'Le NQ face au 10 ans, au dollar ou au VIX',type:'correl',i:'correl',q:'correlation glissante',ph:'Quand le NQ et le 10 ans bougent ensemble ou en sens contraire : ce qui mène le marché en ce moment.'},
  {id:'actif',t:'Le graphique d’un actif',s:'Choisis parmi les marchés suivis',type:'actif',sym:'NQ=F',prix:true,choix:true,i:'chandelier',dec:2,q:'graphique actif symbole',ph:'Un graphique complet, à toi de choisir l’actif, l’unité de temps, la ligne ou les bougies.'},
  {id:'libre',t:'Le graphique libre',s:'Tape n’importe quel symbole',type:'actif',sym:'AAPL',prix:true,libre:true,i:'loupe',dec:2,q:'libre symbole recherche',ph:'Une action, un ETF, une devise : tape son symbole (AAPL, QQQ, EURUSD=X…).'},
  {id:'liste',t:'Ta liste de cours',s:'Les marchés que tu choisis',type:'liste',i:'liste',q:'liste cours watchlist',ph:'Tes marchés en une liste, avec leur petite courbe du jour.'}
]);
function mtBibEl(id){for(var i=0;i<MT_BIB.length;i++)if(MT_BIB[i].id===id)return MT_BIB[i];return null}
// Les symboles qu'on choisit dans « Le graphique d'un actif » (et les noms courts qu'on peut taper dans le graphique libre).
var MT_SYM_ALIAS={NQ:'NQ=F',MNQ:'NQ=F',ES:'ES=F',MES:'ES=F',YM:'YM=F',RTY:'RTY=F',M2K:'RTY=F',CL:'CL=F',GC:'GC=F',SI:'SI=F',HG:'HG=F',NG:'NG=F',ZN:'ZN=F',ZB:'ZB=F',
  DXY:'DX-Y.NYB',VIX:'^VIX',VXN:'^VXN',NDX:'^NDX',SPX:'^GSPC',DOW:'^DJI',DJI:'^DJI',RUT:'^RUT',SOX:'^SOX',BTC:'BTC-USD',ETH:'ETH-USD',EURUSD:'EURUSD=X',USDJPY:'JPY=X',GBPUSD:'GBPUSD=X',
  DAX:'^GDAXI',CAC:'^FCHI',NIKKEI:'^N225',TNX:'^TNX'};
function mtSymNorme(s){s=String(s||'').trim().toUpperCase().replace(/\s+/g,'');return MT_SYM_ALIAS[s]||s}
function mtSymValide(s){return /^[\^A-Z0-9][A-Z0-9.\-=^]{0,19}$/.test(s)}

/* ── Les réglages d'une instance ──
   u = l'unité de temps d'un graphique de prix (5m, 15m, 1h, 4h, 1d, 1wk) : 5 min d'office pour un actif (le NQ, les
   indices…), 1 h pour un rendement et la performance relative. Une instance d'avant gardait une période (per) : elle
   devient l'unité qui lui ressemble (mtUnite : 1 J → 5 min, 5 J → 15 min, 1 M → 1 h, 6 M → 4 h, 1 A → Jour, 5 A → Semaine). */
var MT_VUES={mm:'Sur un mois',aa:'Sur un an',niv:'Niveau',diff:'Variation'};
function mtMacroDef(id){return MT_MAC[id]||{vues:['niv'],u:''}}
function mtBibReglages(E,r){
  r=r&&typeof r==='object'?r:{};var o={};
  var per=function(L,d){return L.indexOf(r.per)>=0?r.per:d};
  if(E.type==='actif'){o.u=mtUnite(r.u,r.per,'5m');o.style=r.style==='bougies'?'bougies':'ligne';
    if(E.libre||E.choix){var s=mtSymNorme(r.sym||E.sym);o.sym=mtSymValide(s)?s:E.sym}}
  else if(E.type==='rendement')o.u=mtUnite(r.u,r.per,'1h');
  else if(E.type==='pente')o.per=per(['1M','6M','1A','5A'],'1A');
  else if(E.type==='macro'){var M=mtMacroDef(E.mac);o.vue=M.vues.indexOf(r.vue)>=0?r.vue:M.vues[0];o.per=per(['2A','5A','10A'],'5A')}
  else if(E.type==='pc'||E.type==='fg'){}
  else if(E.type==='relatif'){o.u=mtUnite(r.u,r.per,'1h');var L=Array.isArray(r.syms)?r.syms.filter(function(s){return MT_REL.some(function(z){return z[0]===s})}):[];o.syms=L.length>=2?L:['NQ=F','ES=F','YM=F','RTY=F']}
  else if(E.type==='correl'){o.avec=MT_COR.some(function(z){return z[0]===r.avec})?r.avec:'^TNX';o.fen=[20,60].indexOf(+r.fen)>=0?+r.fen:20;o.per=per(['6M','1A'],'1A')}
  else if(E.type==='liste'){var S=Array.isArray(r.syms)?r.syms.map(mtSymNorme).filter(mtSymValide):[];o.syms=(S.length?S:['NQ=F','ES=F','^VIX','^TNX','DX-Y.NYB','GC=F','CL=F','BTC-USD']).slice(0,20)}
  else if(E.type==='secteurs'||E.type==='monde')o.per=per(['1J','5J','1M'],'1J');
  return o;
}
function mtBibPropre(b){
  var o={};if(!b||typeof b!=='object'||Array.isArray(b))return o;
  Object.keys(b).forEach(function(k){var I=b[k],E=I&&mtBibEl(I.e);if(!/^bib-[a-z0-9]{4,14}$/.test(k)||!E)return;o[k]={e:E.id,r:mtBibReglages(E,I.r),n:+I.n||0}});
  return o;
}
function mtBibLargeur(b){var I=mtPref().biblio[b],E=I&&mtBibEl(I.e);return E&&['relatif','correl','courbe','secteurs'].indexOf(E.type)>=0?4:4}
// Le titre d'une instance : celui de l'élément, ou l'actif choisi.
function mtBibTitre(I,E){
  if(E.libre||E.choix){var s=I.r.sym,c=MT_CHOIX.filter(function(z){return z[0]===s})[0];return c?c[1]:s}
  return E.t;
}
function mtBibInfo(b){
  var P=MT.pref||mtPref(),I=P.biblio&&P.biblio[b];if(!I)return null;
  var E=mtBibEl(I.e);if(!E)return null;var C=mtCat(E.cat);
  return {t:mtBibTitre(I,E),s:E.libre||E.choix?(I.r.sym+' · '+C.nom):C.nom+' · '+E.s,n:mtBibTitre(I,E),i:E.i||C.i,c:C.c,cp:C.cp,bib:true,type:E.type,e:E.id};
}
function mtBibCombien(id){var P=mtPref();return Object.keys(P.biblio).filter(function(k){return P.biblio[k].e===id}).length}

/* ══════════ Les données ══════════ */
var MT_TTL={'1J':60e3,'5J':120e3,'1M':600e3,'3M':1800e3,'6M':3600e3,'1A':3600e3,'5A':6*3600e3};
// Une période (1J…5A : ?p=) ou une unité de temps (5m…1wk : ?i=) : le paramètre de l'API et le temps avant de relire.
function mtBibQ(x){return MT_UNI_TTL[x]?'&i='+x:'&p='+x}
function mtBibTtl(x){return MT_UNI_TTL[x]||MT_TTL[x]||60e3}
// La signature d'un relevé de bougies : il n'est redessiné que s'il a changé.
function mtBibSigB(d){var B=d&&d.b;return B&&B.length?B.length+':'+JSON.stringify(B[B.length-1])+':'+d.p:''}
// Un graphique entier (bougies) : /api/serie?s=…&i=… (ou &p=…, une période : la corrélation)
function mtBibSerie(sym,x){
  var k=sym+'|'+x,S=MTB.serie[k]||(MTB.serie[k]={d:null,err:false,t:0,enCours:false,introuvable:false});
  if(S.enCours||S.introuvable||(S.t&&Date.now()-S.t<mtBibTtl(x)))return S;
  S.enCours=true;
  var avant=mtBibSigB(S.d),err0=S.err;
  fetch('/api/serie?s='+encodeURIComponent(sym)+mtBibQ(x),{cache:'no-store'}).then(function(r){
    if(r.status===404){S.introuvable=true;throw new Error('introuvable')}
    if(!r.ok)throw new Error('statut '+r.status);return r.json()}).then(function(j){if(!j||!Array.isArray(j.b)||!j.b.length)throw new Error('vide');S.d=j;S.err=false})
    .catch(function(){S.err=true}).then(function(){S.enCours=false;S.t=Date.now();if(mtBibSigB(S.d)!==avant||S.err!==err0||S.introuvable)mtBibDep('s:'+k)});
  return S;
}
/* Les aperçus et les listes : le « spark » de Yahoo, vingt symboles d'un coup ; les demandes d'un même instant
   partent ensemble (x : une période, ou une unité de temps — la performance relative). */
function mtBibSpark(sym,x){
  var k=sym+'|'+x,S=MTB.spark[k]||(MTB.spark[k]={d:null,err:false,t:0,enCours:false});
  if(S.enCours||(S.t&&Date.now()-S.t<mtBibTtl(x)))return S;
  S.enCours=true;(MTB.file[x]=MTB.file[x]||[]).push(sym);
  clearTimeout(MTB.fileT);MTB.fileT=setTimeout(mtBibVider,40);
  return S;
}
function mtBibVider(){
  Object.keys(MTB.file).forEach(function(per){
    var L=MTB.file[per].filter(function(x,i,a){return a.indexOf(x)===i});delete MTB.file[per];
    for(var i=0;i<L.length;i+=20)(function(G){
      fetch('/api/serie?l='+encodeURIComponent(G.join(','))+mtBibQ(per),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('statut '+r.status);return r.json()})
        .then(function(j){var Sx=(j&&j.series)||{};G.forEach(function(s){var S=MTB.spark[s+'|'+per];if(Sx[s]){S.d=Sx[s];S.err=false}else S.err=true})})
        .catch(function(){G.forEach(function(s){MTB.spark[s+'|'+per].err=true})})
        .then(function(){G.forEach(function(s){var S=MTB.spark[s+'|'+per];S.enCours=false;S.t=Date.now()});mtBibDep('k:'+per,G)});
    })(L.slice(i,i+20));
  });
  var M=MTB.fileM.filter(function(x,i,a){return a.indexOf(x)===i});MTB.fileM=[];
  for(var j=0;j<M.length;j+=12)(function(G){
    fetch('/api/macro?l='+G.join(','),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('statut '+r.status);return r.json()})
      .then(function(o){var Sx=(o&&o.series)||{};G.forEach(function(id){var S=MTB.macro[id];if(Sx[id]){S.d=Sx[id];S.err=false}else S.err=true})})
      .catch(function(){G.forEach(function(id){MTB.macro[id].err=true})})
      .then(function(){G.forEach(function(id){var S=MTB.macro[id];S.enCours=false;S.t=Date.now()});mtBibDep('m',G)});
  })(M.slice(j,j+12));
}
// Une série macro (relue toutes les heures ; la source, elle, se met à jour au rythme de ses publications).
function mtBibMacro(id){
  var S=MTB.macro[id]||(MTB.macro[id]={d:null,err:false,t:0,enCours:false});
  if(S.enCours||(S.t&&Date.now()-S.t<3600e3))return S;
  S.enCours=true;MTB.fileM.push(id);clearTimeout(MTB.fileT);MTB.fileT=setTimeout(mtBibVider,40);
  return S;
}
function mtBibNdx(){
  var S=MTB.ndx;if(S.enCours||(S.t&&Date.now()-S.t<60e3))return S;S.enCours=true;
  mtGet('/api/marche?q=ndx').then(function(j){if(!j||!Array.isArray(j.rows)||!j.rows.length)throw new Error('vide');S.d=j;S.err=false})
    .catch(function(){S.err=true}).then(function(){S.enCours=false;S.t=Date.now();mtBibDep('ndx')});
  return S;
}
function mtBibRes100(){
  var S=MTB.res100;if(S.enCours||(S.t&&Date.now()-S.t<3*3600e3))return S;S.enCours=true;
  mtGet('/api/marche?q=resultats100').then(function(j){if(!j||!Array.isArray(j.resultats))throw new Error('vide');S.d=j;S.err=false})
    .catch(function(){S.err=true}).then(function(){S.enCours=false;S.t=Date.now();mtBibDep('res100')});
  return S;
}
/* Ce dont une instance a besoin (des clés) : quand l'une arrive, le bloc se redessine. */
function mtBibCles(I,E){
  var r=I.r,t=E.type;
  if(t==='actif')return ['s:'+(r.sym||E.sym)+'|'+r.u];
  if(t==='rendement')return MT_UNI_INTRA[r.u]?['ou:'+E.k+'|'+r.u,'oblig']:['histo','oblig'];
  if(t==='courbe'||t==='pente')return ['histo','oblig'];
  if(t==='fedproba'||t==='fedtraj')return ['fed'];
  if(t==='macro'||t==='pc'||t==='fg')return ['m:'+E.mac,'agenda'];
  if(t==='ndxmv'||t==='ndxlg')return ['ndx'];
  if(t==='res100')return ['res100'];
  if(t==='terme')return ['k:1M'];
  if(t==='secteurs'||t==='monde')return ['k:'+r.per];
  if(t==='relatif')return ['k:'+r.u];
  if(t==='correl')return ['s:NQ=F|'+r.per,'s:'+r.avec+'|'+r.per];
  if(t==='liste')return ['k:1J'];
  return [];
}
// Une donnée arrive (k, et pour un relevé groupé la liste des symboles ou des séries) : les blocs et les aperçus qui l'attendent se redessinent.
function mtBibDep(k,G){
  if(!MT.ouvert)return;
  var P=mtPref();
  Object.keys(P.biblio).forEach(function(b){var I=P.biblio[b],E=mtBibEl(I.e);if(!E)return;
    var C=mtBibCles(I,E);
    if(C.indexOf(k)>=0||(k==='m'&&G&&C.some(function(c){return G.indexOf(c.slice(2))>=0}))||(/^s:/.test(k)&&C.indexOf(k)>=0))mtRendreBloc(b);
  });
  if(MTB.ouvert)mtBibApercusMaj(k,G);
}

/* ══════════ Les graphiques ══════════
   mtGraphe(hôte, {series:[{pts, type:'ligne'|'bougies'|'barres', coul, nom}], temps:'heure'|'jour', f, fmt, base, zero, leg,
     unite, cle, vue, pct})
   Lightweight Charts aux couleurs de la salle : fond transparent, Geist, grille horizontale à peine tracée, axes sans
   filet, réticule blanc en pointillés (jamais d'or), heure de Paris ; la molette fait défiler la page, pas le
   graphique. La légende (leg) dit la valeur sous le réticule, sinon la dernière. Sans la bibliothèque : une courbe SVG.
   unite (5m…1wk) : le graphique s'ouvre sur ses dernières bougies (de 100 à 200 selon sa largeur, mtUniN) ; on remonte le
   temps en le faisant glisser (souris, ou doigt à l'horizontale : un geste vertical fait défiler la page), on l'étire en
   pinçant ou par l'axe du temps. cle : là où on l'a laissé est gardé le temps de la visite (MTG.vues) — au bord droit, il
   suit les nouvelles bougies ; plus loin, il reste sur les mêmes dates quand il se redessine. vue(info) : appelé à chaque
   déplacement avec les bougies affichées ({from, to, droite, series:[{a, z}]}, les rangs dans pts) ; il peut rendre
   {coul} (la couleur de la ligne). pct : chaque série en % depuis la première bougie affichée (la performance relative). */
var MTG={liste:[],off:{},n:0,vues:{}};
function mtGrapheNettoyer(tout){
  MTG.liste=MTG.liste.filter(function(g){if(tout||!g.hote.isConnected){try{g.chart.remove()}catch(_){}return false}return true});
}
// Le décalage de Paris (en secondes) : lu une fois par jour UTC (deux fois le jour d'un changement d'heure, heure par heure).
function mtOffParis(ms){
  var j=Math.floor(ms/864e5),D=MTG.off[j];
  if(D==null){var a=mtDecalage(j*864e5,'Europe/Paris'),z=mtDecalage(j*864e5+864e5-1000,'Europe/Paris');D=MTG.off[j]=a===z?a*60:{}}
  if(typeof D==='number')return D;
  var h=Math.floor(ms/3600e3);return D[h]!=null?D[h]:(D[h]=mtDecalage(h*3600e3,'Europe/Paris')*60);
}
// Une variation en % (la performance relative) : « +1,25 % ».
function mtPctAxe(v){return v==null||!isFinite(v)?'—':(v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString('fr-FR',{minimumFractionDigits:Math.abs(v)<10?2:1,maximumFractionDigits:Math.abs(v)<10?2:1})+' %'}
// Une période (« 2026-08 », « 2026-Q2 », « 2026-10-09 » ou un instant en ms) → le temps du graphique.
function mtTemps(x,temps){
  if(temps==='heure')return Math.round(x/1000)+mtOffParis(x);
  // Une clôture quotidienne datée en ms : la date de la séance, à New York.
  if(typeof x==='number')return mtParts(x,'America/New_York').iso;
  var s=String(x),q=/^(\d{4})-Q(\d)$/.exec(s);
  if(q)return q[1]+'-'+String(+q[2]*3-2).padStart(2,'0')+'-01';
  if(/^\d{4}-\d{2}$/.test(s))return s+'-01';
  return s.slice(0,10);
}
var MT_MOIS_C=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
function mtTempsTxt(t,temps,f){
  if(typeof t==='number'){var d=new Date(t*1000);return d.getUTCDate()+' '+MT_MOIS_C[d.getUTCMonth()]+' '+mtDeux(d.getUTCHours())+':'+mtDeux(d.getUTCMinutes())}
  var y,m,j;if(typeof t==='string'){y=+t.slice(0,4);m=+t.slice(5,7);j=+t.slice(8,10)}else{y=t.year;m=t.month;j=t.day}
  if(f==='Q')return 'T'+Math.ceil(m/3)+' '+y;
  if(f==='M')return MT_MOIS_C[m-1]+' '+y;
  // Une bougie de la semaine : datée de son lundi.
  if(f==='S')return 'Semaine du '+j+' '+MT_MOIS_C[m-1]+' '+y;
  return j+' '+MT_MOIS_C[m-1]+' '+y;
}
function mtGraphe(hote,o){
  // Un hôte encore à part (un bloc dessiné hors de la page, mtB_bib) : le graphique attend qu'il y entre.
  if(!hote)return;
  if(!hote.isConnected){hote._g=o;return}
  mtGrapheNettoyer();
  var pts0=o.series[0]&&o.series[0].pts||[];
  if(pts0.length<2){hote.innerHTML=mtVide('Pas assez de données');return}
  hote.classList.add('att');
  var leg=o.leg,fmt=o.fmt||function(v){return mtPx(v)},uni=!!o.unite,pct=!!o.pct;
  var dessiner=function(){
    if(!hote.isConnected)return;
    var LC=window.LightweightCharts;if(!LC||!LC.createChart)throw new Error('lib');
    hote.innerHTML='';hote.classList.remove('att','mt-g-ga','mt-g-gd');
    var ch=LC.createChart(hote,{autoSize:true,
      layout:{background:{type:'solid',color:'transparent'},textColor:'rgba(237,237,237,.52)',fontFamily:"'Geist',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",fontSize:11,attributionLogo:false},
      grid:{vertLines:{visible:false},horzLines:{color:'rgba(255,255,255,.05)'}},
      rightPriceScale:{borderVisible:false,scaleMargins:{top:.14,bottom:.08},mode:pct?2:0},
      timeScale:{borderVisible:false,timeVisible:o.temps==='heure',secondsVisible:false,rightOffset:2,fixLeftEdge:true,fixRightEdge:true,lockVisibleTimeRangeOnResize:true},
      crosshair:{mode:0,vertLine:{color:'rgba(255,255,255,.3)',width:1,style:3,labelBackgroundColor:'#2A2C32'},horzLine:{color:'rgba(255,255,255,.3)',width:1,style:3,labelBackgroundColor:'#2A2C32'}},
      // À l'unité, le graphique se fait glisser au doigt à l'horizontale (un geste vertical fait défiler la page) et s'étire par
      // l'axe du temps ; la molette fait toujours défiler la salle.
      handleScroll:{mouseWheel:false,pressedMouseMove:true,horzTouchDrag:uni,vertTouchDrag:false},
      handleScale:{mouseWheel:false,pinch:true,axisPressedMouseMove:uni?{time:true,price:false}:false,axisDoubleClickReset:true},
      localization:{locale:'fr-FR',priceFormatter:fmt,percentageFormatter:mtPctAxe,timeFormatter:function(t){return mtTempsTxt(t,o.temps,o.f)}}});
    // Le temps du graphique monte strictement : un doublon (la dernière barre en cours) garde sa dernière valeur. k = le rang
    // du point dans pts (pour vue).
    var propre=function(L){var out=[];L.forEach(function(d,k){if(d.value==null&&d.close==null)return;d.k=k;var p=out[out.length-1];if(p&&p.time===d.time)out[out.length-1]=d;else if(!p||p.time<d.time)out.push(d)});return out};
    var nu=function(L){return L.map(function(d){var x=Object.assign({},d);delete x.k;return x})};
    var S=o.series.map(function(z){
      var t=z.type||'ligne',se,pf={type:'custom',formatter:fmt,minMove:o.pas||.0001},D;
      if(t==='bougies'){se=ch.addCandlestickSeries({upColor:'#30D158',downColor:'#FF453A',borderVisible:false,wickUpColor:'#30D158',wickDownColor:'#FF453A',priceLineVisible:true,lastValueVisible:true,priceFormat:pf});
        D=propre(z.pts.map(function(b){return {time:mtTemps(b[0],o.temps),open:b[1],high:b[2],low:b[3],close:b[4]}}))}
      else if(t==='barres'){se=ch.addHistogramSeries({priceLineVisible:false,lastValueVisible:true,priceFormat:pf,base:0});
        D=propre(z.pts.map(function(p){return {time:mtTemps(p[0],o.temps),value:p[1],color:p[1]>=0?'rgba(220,223,229,.78)':'rgba(137,144,163,.78)'}}))}
      else{se=ch.addLineSeries({color:z.coul||'#E6E8EE',lineWidth:z.epais||2,priceLineVisible:o.series.length===1,priceLineStyle:2,priceLineWidth:1,lastValueVisible:o.series.length===1||!!z.etiquette,
          crosshairMarkerRadius:3,crosshairMarkerBorderColor:'#0e0e11',priceFormat:pf,title:''});
        D=propre(z.pts.map(function(p){return {time:mtTemps(p[0],o.temps),value:p.length>2?p[4]:p[1]}}))}
      se.setData(nu(D));
      return {se:se,z:z,d:D,t:D.map(function(x){return x.time}),coul:z.coul};
    });
    if(o.base!=null&&isFinite(o.base))S[0].se.createPriceLine({price:o.base,color:'rgba(255,255,255,.3)',lineWidth:1,lineStyle:2,axisLabelVisible:false,title:''});
    if(o.zero)S[0].se.createPriceLine({price:0,color:'rgba(255,255,255,.28)',lineWidth:1,lineStyle:0,axisLabelVisible:false,title:''});
    var ts=ch.timeScale(),n0=S[0].d.length;
    // L'ouverture : à l'unité, les dernières bougies (de 100 à 200), ou là où on l'avait laissé (cle) ; sinon tout.
    if(uni&&n0){
      var V=o.cle&&MTG.vues[o.cle],pose=false;
      // Les mêmes bougies, au même endroit (une seule série : par leurs rangs) ; sinon les mêmes dates.
      if(V&&!V.d&&V.t0!=null&&S.length===1&&V.f0!=null){var T0=S[0].t,a0=T0.indexOf(V.t0),z0=T0.indexOf(V.t1);
        if(a0>=0&&z0>=a0){ts.setVisibleLogicalRange({from:a0-V.f0,to:z0+V.f1});pose=true}}
      if(V&&!V.d&&V.t0!=null&&!pose){try{ts.setVisibleRange({from:V.t0,to:V.t1});pose=true}catch(_){}}
      // (Une plage logique va du centre de la première bougie à celui de la dernière : N bougies = de n0 − N à n0 − 1.)
      if(!pose){var N=V&&V.nb?Math.max(20,V.nb):mtUniN(hote.clientWidth);
        if(n0>N)ts.setVisibleLogicalRange({from:n0-N,to:n0-1});else ts.fitContent()}
    }else ts.fitContent();
    // Les bougies affichées en entier, série par série (rangs dans pts) : une seule série, par leurs rangs (à un millionième
    // près : la plage vient d'une division, 403,00000000000006 est la bougie 403) ; plusieurs (elles n'ont pas toutes les
    // mêmes heures), de la première dont le temps entre à la dernière.
    var bornes=function(r){
      if(S.length===1){var n=S[0].d.length,a1=Math.max(0,Math.min(n-1,Math.ceil(r.from-1e-6))),z1=Math.max(a1,Math.min(n-1,Math.floor(r.to+1e-6)));return [{a:S[0].d[a1].k,z:S[0].d[z1].k,ia:a1,iz:z1}]}
      var tr=ts.getVisibleRange();if(!tr)return null;
      return S.map(function(s){var T=s.t,a=0,z=T.length-1;if(z<0)return null;while(a<z&&T[a]<tr.from)a++;while(z>a&&T[z]>tr.to)z--;return {a:s.d[a].k,z:s.d[z].k,ia:a,iz:z}})};
    var B0=null;
    // La légende : la valeur sous le réticule (sinon la dernière) et sa date ; en % depuis la première bougie affichée (pct).
    var val=function(i,v){if(v==null)return '—';if(!pct)return fmt(v);var b=B0&&B0[i]&&S[i].d[B0[i].ia],r=b?(b.close!=null?b.close:b.value):null;return r?mtPctAxe((v/r-1)*100):'—'};
    var der=function(){return S.map(function(s){var p=s.z.pts[s.z.pts.length-1];return {s:s,v:p.length>2?p[4]:p[1],t:mtTemps(p[0],o.temps)}})};
    var ecrire=function(L,t){if(!leg)return;leg.innerHTML='<time>'+esc(mtTempsTxt(t,o.temps,o.f))+'</time>'+L.map(function(x,i){
      return '<span>'+(o.series.length>1?'<i style="background:'+(x.s.z.coul||'#E6E8EE')+'"></i>'+esc(x.s.z.nom||'')+' ':'')+'<b>'+esc(val(i,x.v))+'</b></span>'}).join('')};
    var survol=false;
    var D0=der();ecrire(D0,D0[0].t);
    ch.subscribeCrosshairMove(function(p){
      if(!p||!p.time||!p.point){survol=false;var d=der();ecrire(d,d[0].t);return}
      survol=true;ecrire(S.map(function(s){var v=p.seriesData.get(s.se);return {s:s,v:v==null?null:v.close!=null?v.close:v.value}}),p.time);
    });
    // Ce qu'on a fait glisser est gardé (cle), seulement après un geste : l'ouverture et un redimensionnement ne comptent pas.
    var geste=false;['pointerdown','touchstart'].forEach(function(ev){hote.addEventListener(ev,function(){geste=true},{passive:true})});
    if(uni||pct||o.vue)ts.subscribeVisibleLogicalRangeChange(function(r){
      if(!r||!hote.isConnected)return;
      var B=bornes(r);if(!B||!B[0])return;B0=B;
      var droite=B[0].iz===S[0].d.length-1;
      // Au bord au-delà duquel le graphique continue, les heures de l'axe s'effacent en fondu (le bord de défilement d'iOS) :
      // Lightweight Charts ne recale que les libellés des deux bouts des données, un autre y serait coupé net (biblio.css).
      if(uni){hote.classList.toggle('mt-g-ga',B.some(function(x){return x&&x.ia>0}));hote.classList.toggle('mt-g-gd',!droite)}
      if(uni&&o.cle&&geste){if(droite)MTG.vues[o.cle]={d:true,nb:Math.round(r.to-r.from)+1};
        else if(S.length===1)MTG.vues[o.cle]={d:false,t0:S[0].t[B[0].ia],t1:S[0].t[B[0].iz],f0:B[0].ia-r.from,f1:r.to-B[0].iz};
        else{var tr=ts.getVisibleRange();if(tr)MTG.vues[o.cle]={d:false,t0:tr.from,t1:tr.to}}}
      if(pct&&!survol){var d=der();ecrire(d,d[0].t)}
      if(o.vue){var c=o.vue({from:B[0].a,to:B[0].z,droite:droite,series:B});
        if(c&&c.coul&&c.coul!==S[0].coul&&(S[0].z.type||'ligne')==='ligne'){S[0].coul=c.coul;S[0].se.applyOptions({color:c.coul})}}
    });
    MTG.liste.push({hote:hote,chart:ch});
  };
  var lib=typeof sgLib==='function'?sgLib():Promise.reject(new Error('lib'));
  lib.then(dessiner).catch(function(){
    if(!hote.isConnected)return;hote.classList.remove('att');
    hote.innerHTML=mtSvgLigne(pts0.map(function(p){return [p[0],p.length>2?p[4]:p[1]]}),{h:180,fmt:fmt,base:o.base,zero:o.zero,cls:'mt-sv-grand',temps:o.temps,f:o.f});
    if(leg)leg.innerHTML='<span>Graphique simplifié</span>';
    // Sans la bibliothèque, tout est affiché : les chiffres le disent.
    if(o.vue)try{o.vue({from:0,to:pts0.length-1,droite:true,series:o.series.map(function(z){return {a:0,z:z.pts.length-1}})})}catch(_){}
  });
}
/* Une courbe SVG maison (aperçus, pentes, secours) : survolée, elle dit la date et la valeur (mtSvSurvol). */
function mtSvgLigne(pts,o){
  o=o||{};var W=o.w||300,H=o.h||60,V=pts.map(function(p){return p[1]}).filter(function(v){return v!=null&&isFinite(v)});
  if(V.length<2)return '<span class="mt-sv vide '+(o.cls||'')+'" aria-hidden="true"></span>';
  var all=V.concat(o.zero?[0]:[]).concat(o.base!=null?[o.base]:[]),mn=Math.min.apply(null,all),mx=Math.max.apply(null,all),rg=mx-mn||Math.abs(mx)*.01||1;
  var y=function(v){return (H-3-(v-mn)/rg*(H-6)).toFixed(1)},x=function(i){return (i/(pts.length-1)*W).toFixed(1)};
  var poly=pts.map(function(p,i){return p[1]==null?null:x(i)+','+y(p[1])}).filter(Boolean).join(' ');
  var cls=o.coul||'neutre';
  // Sous zéro (une courbe inversée), la surface entre la ligne et zéro s'éclaire d'ambre : seulement sous zéro.
  var hs=0;for(var ci=0;ci<poly.length;ci++)hs=(hs*31+poly.charCodeAt(ci))|0;
  var cid='mt-sv-'+(hs>>>0).toString(36)+(o.cls||'').replace(/\W/g,'');
  var aire=o.zero&&mn<0?'<clipPath id="'+cid+'"><rect x="0" y="'+y(0)+'" width="'+W+'" height="'+(H-y(0)+1)+'"/></clipPath>'
    +'<polygon class="sous" clip-path="url(#'+cid+')" points="'+x(0)+','+y(0)+' '+poly+' '+W+','+y(0)+'"/>':'';
  var d=o.survol===false?'':' data-sv="'+esc(JSON.stringify({p:pts.map(function(p){return [p[0],p[1]]}),t:o.temps||'jour',f:o.f||'',u:o.u||''}))+'" onpointermove="mtSvSurvol(event,this)" onpointerleave="mtSvSurvol(null,this)"';
  return '<span class="mt-sv '+cls+' '+(o.cls||'')+'"'+d+' role="img" aria-label="'+esc((o.nom?o.nom+' : ':'')+'de '+(o.fmt?o.fmt(V[0]):V[0])+' à '+(o.fmt?o.fmt(V[V.length-1]):V[V.length-1]))+'">'
    +'<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
      +(o.zero?'<line class="zero" x1="0" x2="'+W+'" y1="'+y(0)+'" y2="'+y(0)+'"/>':'')+(o.base!=null?'<line class="base" x1="0" x2="'+W+'" y1="'+y(o.base)+'" y2="'+y(o.base)+'"/>':'')
      +aire+'<polyline points="'+poly+'"/></svg>'
    +(o.survol===false?'':'<i class="mt-sv-pt" aria-hidden="true"></i><em class="mt-sv-tip" aria-hidden="true"></em>')+'</span>';
}
function mtSvSurvol(e,el){
  if(!e){el.classList.remove('survol');return}
  var D;try{D=JSON.parse(el.getAttribute('data-sv'))}catch(_){return}
  var r=el.getBoundingClientRect(),n=D.p.length,i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left)/r.width*(n-1)))),p=D.p[i];if(!p||p[1]==null)return;
  var V=D.p.map(function(q){return q[1]}).filter(function(v){return v!=null}),mn=Math.min.apply(null,V),mx=Math.max.apply(null,V);
  var poly=el.querySelector('polyline'),pt=el.querySelector('.mt-sv-pt'),tip=el.querySelector('.mt-sv-tip');
  // La position verticale se relit sur le tracé (il tient compte du zéro et de la base).
  var pts=poly.getAttribute('points').split(' '),k=Math.min(pts.length-1,Math.round(i/(n-1)*(pts.length-1))),c=pts[k].split(','),svg=el.querySelector('svg').viewBox.baseVal;
  el.classList.add('survol');pt.style.left=(+c[0]/svg.width*100)+'%';pt.style.top=(+c[1]/svg.height*100)+'%';
  var t=D.t==='heure'?mtHM(p[0])+' · '+mtJourTxt(p[0],{day:'numeric',month:'short'}):mtTempsTxt(mtTemps(p[0],'jour'),'jour',D.f);
  tip.textContent=t+' · '+(D.u==='pb'?mtPb(p[1]):D.u==='pct'?mtTx(p[1],2):D.u==='x'?String(p[1]).replace('.',','):mtPx(p[1],Math.abs(p[1])<10?2:Math.abs(p[1])<1000?2:0));
  var w=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(r.width-w,(+c[0]/svg.width)*r.width-w/2))+'px';
}

/* ══════════ Les séries macro : vues, unités, mise en forme ══════════
   vues : mm (variation sur un mois — ou sur une semaine), aa (sur un an), niv (le niveau), diff (la variation en
   nombre : les emplois créés). u : l'unité des valeurs brutes (idx indice, pct %, k milliers, n nombre, md millions de
   dollars, mdd milliards de dollars, m millions de dollars, usd, usd0). */
var MT_MAC={
  cpi:{vues:['mm','aa','niv'],u:'idx'},cpic:{vues:['mm','aa','niv'],u:'idx'},ppi:{vues:['mm','aa','niv'],u:'idx'},ppic:{vues:['mm','aa','niv'],u:'idx'},
  imp:{vues:['mm','aa','niv'],u:'idx'},pce:{vues:['mm','aa','niv'],u:'idx'},pcec:{vues:['mm','aa','niv'],u:'idx'},
  nfp:{vues:['diff','niv'],u:'k',mot:'emplois'},chomage:{vues:['niv','diff'],u:'pct'},salaires:{vues:['mm','aa','niv'],u:'usd'},
  inscrits:{vues:['niv','aa'],u:'n'},inscritsc:{vues:['niv','aa'],u:'n'},jolts:{vues:['niv','diff'],u:'k',mot:'postes'},particip:{vues:['niv','diff'],u:'pct'},
  pib:{vues:['niv'],u:'pct',mot:'en rythme annuel'},revenu:{vues:['mm','aa'],u:'md'},conso:{vues:['mm','aa'],u:'md'},epargne:{vues:['niv','diff'],u:'pct'},
  ventes:{vues:['mm','aa','niv'],u:'md'},ventesx:{vues:['mm','aa','niv'],u:'md'},ip:{vues:['mm','aa','niv'],u:'idx'},capu:{vues:['niv','diff'],u:'pct'},
  mises:{vues:['niv','mm','aa'],u:'k',mot:'en rythme annuel'},permis:{vues:['niv','mm','aa'],u:'k',mot:'en rythme annuel'},neufs:{vues:['niv','mm','aa'],u:'k',mot:'en rythme annuel'},
  prixneufs:{vues:['niv','aa'],u:'usd0'},michigan:{vues:['niv','diff'],u:'idx'},empire:{vues:['niv'],u:'idx'},
  effr:{vues:['niv'],u:'pct'},m2:{vues:['aa','niv'],u:'mdd'},bilan:{vues:['niv','aa'],u:'m'},
  pc:{vues:['niv'],u:'x'},fg:{vues:['niv'],u:'idx'}
};
function mtFr(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
function mtMacFmt(v,u,vue){
  if(v==null||!isFinite(v))return '—';
  if(vue==='mm'||vue==='aa')return mtPct(v,1);
  var s=vue==='diff'?(v>0?'+':v<0?'−':''):'',a=vue==='diff'?Math.abs(v):v;
  if(u==='pct')return vue==='diff'?s+mtFr(a,1)+' pt':mtFr(a,a<10?2:1)+' %';
  if(u==='k')return s+(a>=1000?mtFr(a/1000,2)+' M':mtFr(a*1000,0));
  if(u==='n')return s+mtFr(a,0);
  if(u==='md')return s+mtFr(a/1000,a>=1e6?0:1)+' Md$';
  if(u==='mdd')return s+mtFr(a,0)+' Md$';
  if(u==='m')return s+mtFr(a/1000,0)+' Md$';
  if(u==='usd')return s+mtFr(a,2)+' $';
  if(u==='usd0')return s+mtFr(a,0)+' $';
  if(u==='x')return s+mtFr(a,2);
  return s+mtFr(a,a>=100?1:2);
}
function mtMacLag(f,vue){return vue==='aa'?(f==='Q'?4:f==='W'?52:f==='D'?252:12):1}
function mtMacSerie(pts,f,vue){
  if(vue==='niv')return pts.slice();
  var lag=mtMacLag(f,vue);
  return pts.slice(lag).map(function(p,i){var a=pts[i][1];return [p[0],vue==='diff'?Math.round((p[1]-a)*1000)/1000:a?(p[1]/a-1)*100:null]}).filter(function(p){return p[1]!=null});
}
function mtPeriode(p,f){
  var s=String(p);if(f==='Q')return s.replace(/^(\d{4})-Q(\d)$/,'T$2 $1');
  if(f==='M'){var m=/^(\d{4})-(\d{2})/.exec(s);return m?MT_MOIS_C[+m[2]-1].replace('.','')+' '+m[1]:s}
  return mtTempsTxt(s.slice(0,10),'jour','D');
}
// La prochaine publication, lue dans le calendrier (api/agenda) (toutes les annonces américaines de la semaine).
function mtMacProchaine(E){
  if(!E.ff)return null;var now=Date.now();
  var L=(MT.agenda.evts||[]).concat(MT.agenda.faibles||[]).filter(function(e){return e.pays==='USD'&&e.ts>now-60e3&&E.ff.test(e.titre)}).sort(function(a,b){return a.ts-b.ts});
  return L[0]||null;
}

/* ══════════ Les blocs de la bibliothèque ══════════ */
// La pastille d'un bloc : la fraîcheur de ses données (rien quand c'est frais).
function mtBibPil(x,S,court){
  if(!x)return;
  if(!S||!S.d){x.innerHTML='';return}
  if(S.err){x.innerHTML='<span class="mt-pil ambre" data-tip="Le dernier relevé n’a pas répondu : ce sont les données de '+mtHM(S.okT||S.t)+'">Source indisponible · '+mtHM(S.okT||S.t)+'</span>';return}
  var maj=S.d.maj||0,age=Date.now()-maj;
  // Un cours de moins de 45 minutes ne se dit pas (plus aucune mention « différé », 29 octobre 2026) ; au-delà, son heure.
  if(!maj||age<45*60e3){x.innerHTML='';return}
  var ajd=mtParts(maj,'Europe/Paris').iso===mtParts(Date.now(),'Europe/Paris').iso;
  x.innerHTML='<span class="mt-pil gris" data-tip="'+esc('Le dernier cours reçu : '+mtJourTxt(maj,{weekday:'long',day:'numeric',month:'long'})+' à '+mtHM(maj))+'">'
      +(ajd?'Cours de '+mtHM(maj):'Cours du '+esc(mtJourTxt(maj,{day:'numeric',month:'short'})))+'</span>';
}
// Un rail de choix (période, style, vue…) : boutons radio maison, flèches du clavier.
function mtBibRail(b,cle,L,val,lbl){
  return '<div class="mt-rail petit" role="radiogroup" aria-label="'+esc(lbl)+'" onkeydown="mtBibRailTouche(event)">'+L.map(function(z){var on=z[0]===val;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-mf="'+cle+'-'+z[0]+'" onclick="mtBibRegler(\''+b+'\',\''+cle+'\',\''+z[0]+'\')">'+z[1]+'</button>'}).join('')+'</div>';
}
function mtBibRailTouche(e){
  var k=e.key,L=[].slice.call(e.currentTarget.querySelectorAll('button')),i=L.indexOf(document.activeElement),j=-1;if(i<0)return;
  if(k==='ArrowRight'||k==='ArrowDown')j=(i+1)%L.length;else if(k==='ArrowLeft'||k==='ArrowUp')j=(i-1+L.length)%L.length;else if(k==='Home')j=0;else if(k==='End')j=L.length-1;else return;
  e.preventDefault();var mf=L[j].getAttribute('data-mf');L[j].click();
  var n=[].find.call(document.querySelectorAll('#mt [data-mf]'),function(x){return x.getAttribute('data-mf')===mf&&x.offsetParent});if(n)try{n.focus({preventScroll:true})}catch(_){}
}
function mtBibRegler(b,cle,v){
  var P=mtPref(),I=P.biblio[b];if(!I)return;var E=mtBibEl(I.e);
  if(cle==='fen')v=+v;
  // Une autre unité de temps s'ouvre sur ses dernières bougies (ce qu'on avait fait glisser à cette unité est oublié).
  if(cle==='u'&&I.r.u!==v)Object.keys(MTG.vues).forEach(function(k){if(k.indexOf(b+'|')===0&&k.slice(-v.length-1)==='|'+v)delete MTG.vues[k]});
  I.r[cle]=v;I.r=mtBibReglages(E,I.r);mtGarder();mtRendreBloc(b);
}
// Les mots d'une unité de temps, pour la source d'un graphique (ancre : comment la source a calé ses bougies de 4 h).
function mtUniSrc(u,ancre){
  if(u==='4h')return 'bougies de 4 heures, calées '+(ancre==='cme'?'sur la journée du CME (18:00 à New York)':ancre==='seance'?'sur la séance':ancre==='utc'?'sur minuit UTC':ancre==='mix'?'sur les heures de chaque marché':'sur 18:00 à New York');
  return ({'5m':'bougies de 5 minutes','15m':'bougies de 15 minutes','1h':'bougies d’une heure','1d':'une bougie par séance','1wk':'une bougie par semaine'})[u]||'';
}
/* La barre d'outils d'un bloc : ses rails (période, style, vue) ; le bouton « Réglages » est dans l'en-tête (trading.js)
   et ouvre ici le panneau du bloc : ce qui lui est propre (symbole, marchés), puis « Retirer de ma salle ». */
function mtBibOutils(b,rails,regl){
  return (rails?'<div class="mt-bb">'+rails+'</div>':'')
    +(MTB.regl===b?'<div class="mt-bb-p" id="mt-bb-p-'+b+'" role="group" aria-label="Réglages">'+(regl||'')
      +'<div class="mt-bb-pa"><button type="button" class="mt-bt mt-bb-x" onclick="mtBibRetirer(\''+b+'\')">'+mtIco('x')+'Retirer de ma salle</button>'
      +'<button type="button" class="mt-bt" data-mf="regl-ok" onclick="mtBibReglages_(\''+b+'\')">'+mtIco('ok')+'Fermer</button></div></div>':'');
}
function mtBibRegleBouton(b){var r=document.getElementById('mt-r-'+b);if(r){r.classList.toggle('on',MTB.regl===b);r.setAttribute('aria-expanded',String(MTB.regl===b))}return r}
function mtBibReglages_(b){
  var av=MTB.regl;MTB.regl=MTB.regl===b?null:b;
  if(av&&av!==b){mtRendreBloc(av);mtBibRegleBouton(av)}
  mtRendreBloc(b);var r=mtBibRegleBouton(b);
  var el=document.getElementById('mt-b-'+b),f=el&&(MTB.regl===b?el.querySelector('.mt-bb-p input,.mt-bb-p button'):r);if(f)try{f.focus({preventScroll:true})}catch(_){}
}
function mtBibSrc(t){return '<p class="mt-src">'+t+'</p>'}
var MT_PER_LIB={'1J':'sur la séance','5J':'sur 5 jours','1M':'sur un mois','3M':'sur trois mois','6M':'sur six mois','1A':'sur un an','5A':'sur cinq ans'};

// ── Un actif : le cours, la variation de la période, le graphique (ligne ou bougies), les repères de la période ──
var MT_CHOIX=[['NQ=F','NQ'],['ES=F','ES'],['YM=F','YM'],['RTY=F','RTY'],['^NDX','Nasdaq 100'],['^GSPC','S&P 500'],['^VIX','VIX'],['^VXN','VXN'],['^TNX','10 ans (indice)'],
  ['DX-Y.NYB','Dollar'],['GC=F','Or'],['CL=F','Pétrole'],['BTC-USD','Bitcoin'],['ETH-USD','Ether'],['EURUSD=X','EUR/USD'],['JPY=X','USD/JPY'],['^SOX','SOX'],['NVDA','Nvidia'],
  ['AAPL','Apple'],['MSFT','Microsoft'],['AMZN','Amazon'],['META','Meta'],['GOOGL','Alphabet'],['TSLA','Tesla'],['QQQ','QQQ'],['SPY','SPY'],['^N225','Nikkei'],['^GDAXI','DAX']];
/* Ce que disent les chiffres d'un actif. Une unité de la journée (5 min → 4 h) : la séance — sa variation face à la clôture
   d'avant, son ouverture, son plus haut, son plus bas (j, que donne l'API). Jour et Semaine : la période affichée, de la
   bougie i0 à i1 (elle suit le glisser) — sa variation face à la clôture d'avant la première bougie. */
function mtBibActifChiffres(d,u,i0,i1){
  var B=d.b,n=B.length;
  if(MT_UNI_INTRA[u]){
    var j=d.j||{},pc=d.pc!=null?d.pc:B[0][1],dv=d.p-pc;
    return {dv:dv,pct:pc?dv/pc*100:null,lib:j.d&&j.v===false?'sur la séance du '+mtDateC(j.d,{weekday:'short',day:'numeric',month:'short'}):'sur la séance',
      k:[['Ouverture',j.o!=null?j.o:B[0][1]],['Plus haut',j.h!=null?j.h:B[n-1][2]],['Plus bas',j.l!=null?j.l:B[n-1][3]],['Clôture d’avant',pc]]};
  }
  i0=Math.max(0,Math.min(n-1,i0));i1=Math.max(i0,Math.min(n-1,i1));
  var base=i0>0?B[i0-1][4]:B[i0][1],fin=B[i1][4],hi=-Infinity,lo=Infinity;
  for(var i=i0;i<=i1;i++){if(B[i][2]>hi)hi=B[i][2];if(B[i][3]<lo)lo=B[i][3]}
  var dv=fin-base;
  return {dv:dv,pct:base?dv/base*100:null,lib:mtUniPeriode(u,i1-i0+1,i1===n-1,B[i0][0],B[i1][0]),k:[['Ouverture',B[i0][1]],['Plus haut',hi],['Plus bas',lo],['Début de période',base]]};
}
function mtBibActifHTML(C,fmt,sg){
  return {em:(C.dv>0?'+':C.dv<0?'−':'')+fmt(Math.abs(C.dv))+' ('+mtPct(C.pct)+')',
    k:C.k.map(function(z){return '<div class="mt-kv"><em>'+z[0]+'</em><b>'+fmt(z[1])+'</b></div>'}).join('')};
}
function mtBibActif(el,x,I,E,b){
  var r=I.r,sym=r.sym||E.sym,u=r.u,intra=!!MT_UNI_INTRA[u],S=mtBibSerie(sym,u),d=S.d;
  var choix=E.choix?'<div class="mt-bb-ch" role="group" aria-label="L’actif">'+MT_CHOIX.map(function(z){return '<button type="button" class="mt-chip'+(z[0]===sym?' on':'')+'" aria-pressed="'+(z[0]===sym)+'" onclick="mtBibRegler(\''+b+'\',\'sym\',\''+z[0]+'\')">'+esc(z[1])+'</button>'}).join('')+'</div>':'';
  var libre=E.libre||E.choix?'<form class="mt-bb-f" onsubmit="event.preventDefault();mtBibSymbole(\''+b+'\',this)"><label><span>'+(E.libre?'Le symbole':'Ou un autre symbole')+'</span>'
    +'<input type="text" name="s" value="'+esc(E.libre?sym:'')+'" placeholder="AAPL, QQQ, EURUSD=X, ^VIX…" autocomplete="off" spellcheck="false" maxlength="20" data-mf="sym"></label>'
    +'<button type="submit" class="mt-bt">'+mtIco('ok')+'Afficher</button></form>':'';
  var rails=mtUniRail('u',u,'mtBibRegler(\''+b+'\',\'u\',','Unité de temps du graphique')+mtBibRail(b,'style',[['ligne','Ligne'],['bougies','Bougies']],r.style,'Style du graphique');
  var tete=mtBibOutils(b,rails,choix+libre);
  mtBibPil(x,S);
  if(!d){el.innerHTML=tete+(S.introuvable?mtVide('Symbole introuvable : '+esc(sym),'Ouvre les réglages pour en taper un autre (AAPL, QQQ, EURUSD=X…).'):mtAttente(S.err,'Yahoo ne répond pas pour '+esc(sym)+'. Nouvel essai dans une minute.'));return}
  var B=d.b,n=B.length,dec=E.dec!=null&&!E.libre&&!E.choix?E.dec:(d.p>=1000?2:d.p>=10?2:4),fmt=function(v){return mtPx(v,dec)};
  var prix=!(E.prix===false||(!E.prix&&!E.libre&&!E.choix));
  // Les chiffres de départ : la séance, ou les dernières bougies qu'affichera le graphique (vue les tient ensuite à jour).
  var C=mtBibActifChiffres(d,u,n-mtUniN(MTB.w),n-1),H=mtBibActifHTML(C,fmt),sg=prix?mtSigne(C.dv):'';
  el.innerHTML=tete
    +'<div class="mt-ac-h"><b class="mt-ac-p">'+fmt(d.p)+'</b><em class="'+sg+'">'+H.em+'</em><small>'+esc(C.lib)+'</small></div>'
    +'<div class="mt-g"><div class="mt-g-c"></div><div class="mt-g-leg"></div></div>'
    +'<div class="mt-ac-k">'+H.k+'</div>'
    +mtBibSrc('Yahoo Finance · '+esc(d.s||sym)+(d.nom?' · '+esc(d.nom):'')+' · '+mtUniSrc(u,d.ancre)+' · heure de Paris');
  var coul=function(s){return s==='pos'?'#30D158':s==='neg'?'#FF453A':'#E6E8EE'};
  // Jour et Semaine : la variation, la ligne et les repères suivent la période affichée.
  var vue=intra?null:function(info){
    var hote=document.getElementById('mt-c-'+b);if(!hote)return null;
    var C2=mtBibActifChiffres(d,u,info.from,info.to),H2=mtBibActifHTML(C2,fmt),s2=prix?mtSigne(C2.dv):'';
    var em=hote.querySelector('.mt-ac-h em'),sm=hote.querySelector('.mt-ac-h small'),k=hote.querySelector('.mt-ac-k');
    if(em){em.className=s2;em.textContent=H2.em}if(sm)sm.textContent=C2.lib;if(k&&k.innerHTML!==H2.k)k.innerHTML=H2.k;
    return {coul:coul(s2)};
  };
  mtGraphe(el.querySelector('.mt-g-c'),{series:[{pts:r.style==='bougies'?B:B.map(function(z){return [z[0],z[4]]}),type:r.style==='bougies'?'bougies':'ligne',coul:coul(sg)}],
    temps:intra?'heure':'jour',f:u==='1wk'?'S':'',fmt:fmt,base:intra?C.k[3][1]:null,leg:el.querySelector('.mt-g-leg'),pas:Math.pow(10,-dec),
    unite:u,cle:b+'|'+sym+'|'+u,vue:vue});
}
// Les cours quotidiens arrivent en ms : pour un graphique « jour », on les ramène à la date de New York.
function mtBibSymbole(b,f){
  var s=mtSymNorme(f.s.value);if(!mtSymValide(s)){f.s.setAttribute('aria-invalid','true');f.s.focus();return}
  var P=mtPref(),I=P.biblio[b];if(!I)return;I.r.sym=s;I.r=mtBibReglages(mtBibEl(I.e),I.r);mtGarder();MTB.regl=null;MT.cartePosee='';mtGrille();
}

// ── Un rendement (3 mois → 30 ans) : la même source que le bloc des obligations ──
function mtBibRendement(el,x,I,E,b){
  var r=I.r,u=r.u,intra=!!MT_UNI_INTRA[u],T=MT.oblig.d&&MT.oblig.d.taux,q=T&&T[E.k],kk=MT_OBL.filter(function(z){return z[0]===E.k})[0];
  var tete=mtBibOutils(b,mtUniRail('u',u,'mtBibRegler(\''+b+'\',\'u\',','Unité de temps du graphique'));
  var Ex=mtOblEtat(Date.now());if(x)x.innerHTML=Ex?'<span class="mt-pil'+(Ex.cls?' '+Ex.cls:'')+'" data-tip="'+esc(Ex.tip)+'">'+esc(Ex.txt)+'</span>':'';
  if(!q){el.innerHTML=tete+mtAttente(MT.oblig.err,'Les rendements ne répondent pas. Nouvel essai dans 2 minutes.');return}
  // La série à l'unité (elle lance sa lecture) : la séance (api/taux q=serie), ou les clôtures du Trésor en Jour et en Semaine.
  var S=mtOblSerie(E.k,u),d=q.pc!=null?(q.p-q.pc)*100:null,Su=intra?MT.oblU[E.k+'|'+u]:MT.histo[u==='1wk'?'10A':'2A'];
  var V=S?mtOblVar(S,u,S.pts.length-mtUniN(MTB.w),S.pts.length-1,q):null,hier=d!=null&&!intra?' · '+mtPb(d)+' depuis hier':'';
  el.innerHTML=tete+'<div class="mt-ac-h"><b class="mt-ac-p">'+mtTx(q.p,3)+'</b><em>'+(V?(V.dp>0.05?'▲ ':V.dp<-0.05?'▼ ':'')+mtPb(V.dp):'')+'</em><small>'+esc(V?V.lib:intra?'sur la séance':'')+hier+'</small></div>'
    +'<div class="mt-g">'+(S?'<div class="mt-g-c"></div><div class="mt-g-leg"></div>':intra?mtAttente(Su&&Su.err,'Les rendements de la séance ne répondent pas.'):mtAttente(Su&&Su.err,'L’historique du Trésor ne répond pas.'))+'</div>'
    +mtBibSrc((intra?'En séance : '+(S&&S.src==='marketwatch'?'MarketWatch':S&&S.src==='yahoo'?'Yahoo ('+esc(S.s||MT_OBL_Y[E.k]||'')+')':q.src==='marketwatch'?'MarketWatch':'Yahoo'):'Clôtures officielles du Trésor américain')
      +' · '+esc(kk[2])+' · '+(intra?mtUniSrc(u,S&&S.src==='yahoo'?'seance':'cme'):u==='1wk'?'la clôture de chaque semaine':'une clôture par séance')+' · heure de Paris');
  if(S)mtGraphe(el.querySelector('.mt-g-c'),{series:[{pts:S.pts,coul:mtCat('taux').c}],temps:S.temps,f:u==='1wk'?'S':'',fmt:function(v){return mtTx(v,3)},base:intra?S.pc:null,
    leg:el.querySelector('.mt-g-leg'),unite:u,cle:b+'|'+E.k+'|'+u,vue:intra?null:function(info){
      var hote=document.getElementById('mt-c-'+b);if(!hote)return null;
      var V2=mtOblVar(S,u,info.from,info.to),em=hote.querySelector('.mt-ac-h em'),sm=hote.querySelector('.mt-ac-h small');
      if(em)em.textContent=(V2.dp>0.05?'▲ ':V2.dp<-0.05?'▼ ':'')+mtPb(V2.dp);if(sm)sm.textContent=V2.lib+hier;return null}});
}
// ── La courbe des taux ──
function mtBibCourbe(el,x,I,E,b){
  var H=MT.histo['1A'],T=MT.oblig.d&&MT.oblig.d.taux;mtHisto('1A');
  if(x)x.innerHTML=H&&H.d?'<span class="mt-pil gris" data-tip="Clôtures officielles du Trésor américain">Clôture du '+esc(mtDateC(H.d.courbe.der.d))+'</span>':'';
  el.innerHTML=mtBibOutils(b,'')+(H&&H.d?mtOblCourbeHTML(H.d.courbe,T):mtAttente(H&&H.err,'L’historique du Trésor ne répond pas.'))
    +mtBibSrc('Courbe du Trésor américain (taux de clôture) ; en séance : les cinq échéances suivies.');
}
// ── Une pente : son niveau, sa variation depuis hier et son historique (sous zéro : inversée) ──
function mtBibPente(el,x,I,E,b){
  var r=I.r,T=MT.oblig.d&&MT.oblig.d.taux,H=MT.histo[r.per==='5A'?'5A':'1A'];mtHisto(r.per==='5A'?'5A':'1A');
  var tete=mtBibOutils(b,mtBibRail(b,'per',[['1M','1 M'],['6M','6 M'],['1A','1 A'],['5A','5 A']],r.per,'Période'));
  var A=T&&T[E.a],B=T&&T[E.b];
  var e=A&&B?(B.p-A.p)*100:null,ev=A&&B&&A.pc!=null&&B.pc!=null?(B.pc-A.pc)*100:null,dd=e!=null&&ev!=null?e-ev:null;
  if(x)x.innerHTML=e!=null&&e<0?'<span class="mt-pil ambre">Courbe inversée</span>':'';
  var S=null;
  if(H&&H.d){var Ax={};(H.d.taux[E.a]||[]).forEach(function(z){Ax[z[0]]=z[1]});
    var L=(H.d.taux[E.b]||[]).filter(function(z){return Ax[z[0]]!=null}).map(function(z){return [z[0],Math.round((z[1]-Ax[z[0]])*1000)/10]});
    if(L.length){var der=L[L.length-1][0],dep=new Date(Date.parse(der+'T12:00:00Z')-MT_PER_J[r.per]*864e5).toISOString().slice(0,10);S=L.filter(function(z){return z[0]>=dep})}}
  if(e==null&&!S){el.innerHTML=tete+mtAttente(MT.oblig.err||(H&&H.err),'Les rendements ne répondent pas.');return}
  if(e==null&&S)e=S[S.length-1][1];
  el.innerHTML=tete+'<div class="mt-ac-h'+(e<0?' inv':'')+'"><b class="mt-ac-p">'+mtPb(Math.round(e*10)/10)+'</b><em>'+(dd==null?'':Math.abs(dd)<.5?'stable depuis hier':dd>0?'se pentifie ('+mtPb(dd)+')':'s’aplatit ('+mtPb(dd)+')')+'</em>'
      +'<small>'+(e<0?'courbe inversée : le '+(E.a==='3m'?'3 mois':E.a+' ans')+' rapporte plus que le '+E.b+' ans':'courbe normale : le long terme rapporte plus')+'</small></div>'
    +'<div class="mt-g">'+(S&&S.length>1?'<div class="mt-g-c"></div><div class="mt-g-leg"></div>':mtAttente(H&&H.err,'L’historique du Trésor ne répond pas.'))+'</div>'
    +mtBibSrc('Écart '+esc(E.s.split(',')[0])+' · clôtures officielles du Trésor américain · en séance : MarketWatch ou Yahoo.');
  if(S&&S.length>1)mtGraphe(el.querySelector('.mt-g-c'),{series:[{pts:S,coul:mtCat('taux').c}],temps:'jour',fmt:function(v){return mtPb(v)},zero:true,leg:el.querySelector('.mt-g-leg')});
}
// ── La Fed : la prochaine réunion, la trajectoire ──
function mtBibFed(el,x,I,E,b){
  var now=Date.now(),R=mtFedReunions(now);
  if(x)x.innerHTML=MT.fed.d?mtFedPil(now):'';
  if(!MT.fed.d){el.innerHTML=mtBibOutils(b,'')+mtAttente(MT.fed.err,'Les contrats fed funds ne répondent pas.');return}
  if(!R.length){el.innerHTML=mtBibOutils(b,'')+mtVide('Aucune réunion à venir dans les contrats');return}
  el.innerHTML=mtBibOutils(b,'')+(E.type==='fedproba'?mtFedProbaHTML(now):mtFedTrajHTML(now))+mtFedSrc();
}
// ── Une série macro : la dernière valeur, la précédente, sur un an, la prochaine publication, le graphique ──
function mtBibMacroBloc(el,x,I,E,b){
  var r=I.r,M=mtMacroDef(E.mac),S=mtBibMacro(E.mac),d=S.d;
  var rails=(M.vues.length>1?mtBibRail(b,'vue',M.vues.map(function(v){return [v,v==='mm'&&d&&d.f==='W'?'Sur une semaine':MT_VUES[v]]}),r.vue,'Ce que montre le graphique'):'')
    +mtBibRail(b,'per',[['2A','2 A'],['5A','5 A'],['10A','10 A']],r.per,'Période');
  var tete=mtBibOutils(b,rails);
  if(!d){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.err,'La source de cette série ne répond pas. Nouvel essai dans une heure.');return}
  if(x)x.innerHTML=S.err?'<span class="mt-pil ambre">Source indisponible · '+mtHM(S.t)+'</span>':'';
  var V=mtMacSerie(d.pts,d.f,r.vue),n=V.length,der=V[n-1],av=V[n-2];
  var lag=mtMacLag(d.f,'aa'),P=d.pts,np=P.length,a1=np>lag?(M.u==='pct'?P[np-1][1]-P[np-1-lag][1]:(P[np-1][1]/P[np-1-lag][1]-1)*100):null;
  var nx=mtMacProchaine(E),fmt=function(v){return mtMacFmt(v,M.u,r.vue)};
  var span={'2A':2,'5A':5,'10A':10}[r.per],par={M:12,Q:4,W:52,D:252}[d.f]||12,G=V.slice(-span*par);
  el.innerHTML=tete
    +'<div class="mt-mc"><div class="mt-kv mt-mc-d"><em>Dernière · '+esc(mtPeriode(der[0],d.f))+'</em><b>'+fmt(der[1])+'</b>'+(M.mot&&r.vue!=='mm'&&r.vue!=='aa'?'<small>'+esc(M.mot)+'</small>':'')+'</div>'
      +'<div class="mt-kv"><em>Précédente</em><b>'+(av?fmt(av[1]):'—')+'</b></div>'
      +'<div class="mt-kv"><em>Sur un an</em><b>'+(a1==null?'—':M.u==='pct'?(a1>0?'+':a1<0?'−':'')+mtFr(Math.abs(a1),1)+' pt':mtPct(a1,1))+'</b></div>'
      +'<div class="mt-kv"><em>Prochaine</em><b>'+(nx?esc(mtJourTxt(nx.ts,{weekday:'short',day:'numeric',month:'short'}))+' '+mtHM(nx.ts):'—')+'</b>'
        +'<small>'+(nx?esc(nx.impact==='High'?'fort impact':nx.impact==='Medium'?'impact moyen':'impact faible'):E.ff?'pas dans le calendrier de la semaine':'pas dans le calendrier Minotor')+'</small></div></div>'
    +'<div class="mt-g"><div class="mt-g-c"></div><div class="mt-g-leg"></div></div>'
    +'<p class="mt-mc-ph"><b>Pour le NQ</b> '+esc(E.ph)+'</p>'
    +mtBibSrc(esc(mtMacSrc(d.src))+' · données de '+esc(mtPeriode(P[np-1][0],d.f))+' · relu à '+mtHM(S.t));
  mtGraphe(el.querySelector('.mt-g-c'),{series:[{pts:G,type:r.vue==='niv'?'ligne':'barres',coul:'#E6E8EE'}],temps:'jour',f:d.f,fmt:fmt,zero:r.vue!=='niv',leg:el.querySelector('.mt-g-leg')});
}
function mtMacSrc(s){return ({bls:'BLS (Bureau of Labor Statistics)','bls-api':'BLS (API publique)','dbnomics:bea':'BEA, via DBnomics','dbnomics:fed':'Réserve fédérale, via DBnomics',census:'Census Bureau',dol:'Département du Travail',umich:'Université du Michigan',nyfed:'Fed de New York',cboe:'CBOE',cnn:'CNN Business'})[s]||s}
// ── Le ratio put / call du CBOE : le total, les actions, les indices ──
function mtBibPc(el,x,I,E,b){
  var S=mtBibMacro('pc'),d=S.d,tete=mtBibOutils(b,'');
  if(!d){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.err,'Le CBOE ne répond pas.');return}
  if(x)x.innerHTML=S.err?'<span class="mt-pil ambre">Source indisponible · '+mtHM(S.t)+'</span>':'';
  var P=d.pts,der=P[P.length-1],m=P.slice(-10).reduce(function(s,p){return s+p[1]},0)/Math.min(10,P.length),A=d.aux||{},ac=(A.Actions||[]).slice(-1)[0],ix=(A.Indices||[]).slice(-1)[0];
  var lec=der[1]>=1.1?'beaucoup de puts : la prudence domine':der[1]<=.75?'peu de puts : l’optimisme domine':'équilibré';
  el.innerHTML=tete+'<div class="mt-mc"><div class="mt-kv mt-mc-d"><em>Total · '+esc(mtPeriode(der[0],'D'))+'</em><b>'+mtFr(der[1],2)+'</b><small>'+lec+'</small></div>'
      +'<div class="mt-kv"><em>Moyenne 10 séances</em><b>'+mtFr(m,2)+'</b></div><div class="mt-kv"><em>Actions</em><b>'+(ac?mtFr(ac[1],2):'—')+'</b></div><div class="mt-kv"><em>Indices</em><b>'+(ix?mtFr(ix[1],2):'—')+'</b></div></div>'
    +'<div class="mt-g"><div class="mt-g-c"></div><div class="mt-g-leg"></div></div>'
    +mtBibSrc('CBOE · volumes de la séance (puts ÷ calls) · '+P.length+' séances · relu à '+mtHM(S.t));
  mtGraphe(el.querySelector('.mt-g-c'),{series:[{pts:P,coul:'#E6E8EE',nom:'Total'},{pts:A.Actions||[],coul:mtCat('vol').c,nom:'Actions'},{pts:A.Indices||[],coul:'#8E94A6',nom:'Indices'}].filter(function(z){return z.pts.length>1}),
    temps:'jour',fmt:function(v){return mtFr(v,2)},leg:el.querySelector('.mt-g-leg')});
}
// ── Peur et avidité (CNN) : la jauge, les comparaisons, les sept composantes, l'historique ──
var MT_FG_NOTE={'extreme fear':'Peur extrême',fear:'Peur',neutral:'Neutre',greed:'Avidité','extreme greed':'Avidité extrême'};
function mtBibFg(el,x,I,E,b){
  var S=mtBibMacro('fg'),d=S.d,tete=mtBibOutils(b,'');
  if(!d||!d.extra){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.err,'CNN ne répond pas.');return}
  if(x)x.innerHTML=S.err?'<span class="mt-pil ambre">Source indisponible · '+mtHM(S.t)+'</span>':'';
  var X=d.extra,v=X.score,a=Math.PI*(1-v/100),cx=60+46*Math.cos(a),cy=56-46*Math.sin(a);
  var cmp=function(l,w){return '<div class="mt-kv"><em>'+l+'</em><b>'+(w==null?'—':Math.round(w))+'</b></div>'};
  el.innerHTML=tete+'<div class="mt-fg"><div class="mt-fg-j" role="img" aria-label="'+esc('Peur et avidité : '+Math.round(v)+' sur 100, '+(MT_FG_NOTE[X.note]||X.note))+'">'
      +'<svg viewBox="0 0 120 64" aria-hidden="true"><path class="fond" d="M14 56a46 46 0 0 1 92 0"/><path class="val" d="M14 56a46 46 0 0 1 92 0" pathLength="100" style="stroke-dasharray:'+v.toFixed(1)+' 100"/>'
        +'<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="4.5"/></svg><b>'+Math.round(v)+'</b><span>'+esc(MT_FG_NOTE[X.note]||X.note)+'</span></div>'
      +'<div class="mt-fg-k">'+cmp('Hier',X.veille)+cmp('Il y a une semaine',X.semaine)+cmp('Il y a un mois',X.mois)+cmp('Il y a un an',X.an)+'</div></div>'
    +'<ul class="mt-fg-c">'+(X.comp||[]).map(function(c){return '<li><span>'+esc(c.nom)+'</span><i aria-hidden="true"><i style="width:'+c.score+'%"></i></i><b>'+c.score+'</b><em>'+esc(MT_FG_NOTE[c.note]||c.note)+'</em></li>'}).join('')+'</ul>'
    +'<div class="mt-g mt-g-bas"><div class="mt-g-c"></div><div class="mt-g-leg"></div></div>'
    +mtBibSrc('CNN Business · Fear & Greed Index (données de sa page, non documentées) · relu à '+mtHM(S.t));
  mtGraphe(el.querySelector('.mt-g-c'),{series:[{pts:d.pts,coul:mtCat('vol').c}],temps:'jour',fmt:function(v){return String(Math.round(v))},leg:el.querySelector('.mt-g-leg')});
}
// ── La structure par terme du VIX : aujourd'hui et il y a un mois ──
var MT_TERME=[['^VIX1D','1 j'],['^VIX9D','9 j'],['^VIX','30 j'],['^VIX3M','3 m'],['^VIX6M','6 m'],['^VIX1Y','1 an']];
function mtBibTerme(el,x,I,E,b){
  var S=MT_TERME.map(function(z){return {z:z,S:mtBibSpark(z[0],'1M')}}),ok=S.filter(function(s){return s.S.d&&s.S.d.c&&s.S.d.c.length});
  var tete=mtBibOutils(b,'');
  if(ok.length<3){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.every(function(s){return s.S.err}),'Les indices de volatilité ne répondent pas.');return}
  var maint=ok.map(function(s){return s.S.d.p}),avant=ok.map(function(s){return s.S.d.c[0][1]});
  var vx=ok.filter(function(s){return s.z[0]==='^VIX'})[0],v9=ok.filter(function(s){return s.z[0]==='^VIX9D'})[0],v3=ok.filter(function(s){return s.z[0]==='^VIX3M'})[0];
  var inv=vx&&((v9&&v9.S.d.p>vx.S.d.p)||(v3&&vx.S.d.p>v3.S.d.p));
  if(x)x.innerHTML=inv?'<span class="mt-pil ambre" data-tip="Le court terme au-dessus du long : le marché craint quelque chose de proche">Inversée</span>':'<span class="mt-pil gris" data-tip="La volatilité monte avec l’échéance : la situation habituelle">En contango</span>';
  var all=maint.concat(avant),mn=Math.min.apply(null,all),mx=Math.max.apply(null,all),rg=(mx-mn)||1;mn-=rg*.1;mx+=rg*.1;rg=mx-mn;
  var W=300,H=110,xx=function(i){return (12+i/(ok.length-1)*(W-24)).toFixed(1)},y=function(v){return (8+(mx-v)/rg*(H-16)).toFixed(1)};
  var pl=function(L,c){return '<polyline class="'+c+'" points="'+L.map(function(v,i){return xx(i)+','+y(v)}).join(' ')+'"/>'};
  el.innerHTML=tete+'<div class="mt-te" role="img" aria-label="'+esc('Structure par terme : '+ok.map(function(s,i){return s.z[1]+' '+mtFr(maint[i],2)}).join(', '))+'">'
      +'<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'+pl(avant,'av')+pl(maint,'ap')+'</svg>'
      +ok.map(function(s,i){return '<i style="left:'+(xx(i)/W*100).toFixed(2)+'%;top:'+(y(maint[i])/H*100).toFixed(2)+'%"></i><span class="mt-te-v" style="left:'+(xx(i)/W*100).toFixed(2)+'%;top:'+(y(maint[i])/H*100).toFixed(2)+'%">'+mtFr(maint[i],1)+'</span>'}).join('')+'</div>'
    +'<div class="mt-te-x" aria-hidden="true">'+ok.map(function(s,i){return '<span style="left:'+(xx(i)/W*100).toFixed(2)+'%">'+s.z[1]+'</span>'}).join('')+'</div>'
    +'<div class="mt-cb-l"><span class="der"><i aria-hidden="true"></i>Maintenant</span><span class="m1"><i aria-hidden="true"></i>Il y a un mois</span></div>'
    +'<p class="mt-mc-ph"><b>'+(inv?'Inversée':'En contango')+'</b> '+(inv?'la peur à court terme dépasse celle du long terme : les séances peuvent être plus agitées.':'la volatilité monte avec l’échéance, la situation habituelle d’un marché calme.')+'</p>'
    +mtBibSrc('CBOE, via Yahoo · clôtures quotidiennes');
}
// ── Le Nasdaq 100 : les plus fortes hausses et baisses ──
function mtNdxDate(s){var t=Date.parse(String(s)+' 12:00 UTC');return isFinite(t)?mtDateC(new Date(t).toISOString().slice(0,10),{day:'numeric',month:'long'}):String(s)}
function mtBibNdxL(L){return L.map(function(z){return '<li><code>'+esc(z.s)+'</code><span>'+esc(z.n)+'</span><b>'+mtPx(z.p,2)+'</b><em class="'+mtSigne(z.pct)+'">'+mtPct(z.pct)+'</em></li>'}).join('')}
function mtBibNdxMv(el,x,I,E,b){
  var S=mtBibNdx(),d=S.d,tete=mtBibOutils(b,'');
  if(!d){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.err,'Nasdaq ne répond pas.');return}
  if(x)x.innerHTML='<span class="mt-pil'+(S.err?' ambre':'')+'">'+(S.err?'Source indisponible · '+mtHM(S.t):d.hausse+' en hausse')+'</span>';
  var R=d.rows.slice().sort(function(a,c){return c.pct-a.pct}),h=R.filter(function(z){return z.pct>0}).slice(0,6),ba=R.filter(function(z){return z.pct<0}).reverse().slice(0,6);
  el.innerHTML=tete+'<div class="mt-mv2"><div><div class="mt-st"><span>Les plus fortes hausses</span></div><ol class="mt-ndx">'+mtBibNdxL(h)+'</ol></div>'
    +'<div><div class="mt-st"><span>Les plus fortes baisses</span></div><ol class="mt-ndx">'+mtBibNdxL(ba)+'</ol></div></div>'
    +mtBibSrc('Nasdaq · le Nasdaq 100 '+(d.date?'du '+esc(mtNdxDate(d.date)):'du jour')+' · relu à '+mtHM(S.t));
}
// ── La largeur du Nasdaq 100 : combien montent, la répartition des variations, les dix plus grosses valeurs ──
function mtBibNdxLg(el,x,I,E,b){
  var S=mtBibNdx(),d=S.d,tete=mtBibOutils(b,'');
  if(!d){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.err,'Nasdaq ne répond pas.');return}
  var n=d.rows.length,ph=Math.round(d.hausse/n*100);
  if(x)x.innerHTML='<span class="mt-pil'+(S.err?' ambre':'')+'">'+(S.err?'Source indisponible · '+mtHM(S.t):ph+' % en hausse')+'</span>';
  var C=[[-Infinity,-3,'< −3 %'],[-3,-1,'−3 à −1'],[-1,0,'−1 à 0'],[0,1,'0 à +1'],[1,3,'+1 à +3'],[3,Infinity,'> +3 %']].map(function(c){return {c:c,n:d.rows.filter(function(z){return z.pct>c[0]&&z.pct<=c[1]||(c[0]===-1&&z.pct===0&&false)}).length}});
  C[3].n+=d.rows.filter(function(z){return z.pct===0}).length;
  var mx=Math.max.apply(null,C.map(function(c){return c.n}).concat([1]));
  var top=d.rows.slice().sort(function(a,c){return (c.cap||0)-(a.cap||0)}).slice(0,10),th=top.filter(function(z){return z.pct>0}).length;
  el.innerHTML=tete+'<div class="mt-la"><div class="mt-la-b" role="img" aria-label="'+esc(d.hausse+' valeurs en hausse, '+d.baisse+' en baisse')+'"><i class="pos" style="flex-grow:'+d.hausse+'"></i><i class="neg" style="flex-grow:'+d.baisse+'"></i></div>'
      +'<div class="mt-la-l"><span class="pos"><b>'+d.hausse+'</b> en hausse</span><span><b>'+(d.inch||0)+'</b> stables</span><span class="neg"><b>'+d.baisse+'</b> en baisse</span></div></div>'
    +'<div class="mt-st"><span>La répartition des variations</span></div>'
    +'<div class="mt-la-h" role="img" aria-label="'+esc(C.map(function(c){return c.c[2]+' : '+c.n}).join(', '))+'">'+C.map(function(c,i){return '<div><b>'+c.n+'</b><i class="'+(i<3?'neg':'pos')+'" style="height:'+Math.max(4,c.n/mx*100).toFixed(0)+'%"></i><span>'+c.c[2]+'</span></div>'}).join('')+'</div>'
    +'<div class="mt-st"><span>Les dix plus grosses valeurs</span><em>'+th+' sur 10 en hausse</em></div>'
    // Les dix plus grosses valeurs, chacune avec le logo de son entreprise (trading.js, mtLogoEnt : 31 octobre 2026).
    +'<div class="mt-la-t">'+top.map(function(z){return '<span class="'+mtSigne(z.pct)+'" data-tip="'+esc(z.n+' : '+mtPct(z.pct))+'">'+(typeof mtLogoEnt==='function'?mtLogoEnt(z,20):'')+'<b>'+esc(z.s)+'</b><em>'+mtPct(z.pct,1)+'</em></span>'}).join('')+'</div>'
    +mtBibSrc('Nasdaq · '+n+' valeurs '+(d.date?'au '+esc(mtNdxDate(d.date)):'')+' · relu à '+mtHM(S.t));
}
// ── Les résultats à venir du Nasdaq 100 ──
function mtBibRes(el,x,I,E,b){
  var S=mtBibRes100(),d=S.d,tete=mtBibOutils(b,'');
  if(!d){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.err,'Le calendrier de Nasdaq ne répond pas.');return}
  var R=d.resultats;if(x)x.innerHTML=R.length?'<span class="mt-pil">'+R.length+' publication'+(R.length>1?'s':'')+'</span>':'';
  if(!R.length){el.innerHTML=tete+mtVide('Aucune publication du Nasdaq 100 dans les dix prochaines séances');return}
  var J={};R.forEach(function(z){(J[z.date]=J[z.date]||[]).push(z)});
  var auj=mtParts(Date.now(),'America/New_York').iso,cap10=R.slice().sort(function(a,c){return (c.cap||0)-(a.cap||0)}).slice(0,5).map(function(z){return z.sym});
  el.innerHTML=tete+Object.keys(J).sort().map(function(j){var lib=j===auj?'Aujourd’hui':j===mtIsoPlus(auj,1)?'Demain':mtDateC(j,{weekday:'long',day:'numeric',month:'long'});
    return '<div class="mt-st"><span>'+esc(lib.charAt(0).toUpperCase()+lib.slice(1))+'</span><em>'+J[j].length+'</em></div><ul class="mt-rs">'+J[j].map(function(z){
      return '<li class="'+(cap10.indexOf(z.sym)>=0?'gros':'')+'"><code>'+esc(z.sym)+'</code><span>'+esc(z.nom)+'</span><em>'+(z.quand==='avant'?'avant l’ouverture':z.quand==='apres'?'après la clôture':'heure non dite')+'</em>'
        +'<b data-tip="Bénéfice par action attendu (un an plus tôt : '+(z.bpaAv==null?'—':mtFr(z.bpaAv,2)+' $')+')">'+(z.bpa==null?'—':mtFr(z.bpa,2)+' $')+'</b></li>'}).join('')+'</ul>'}).join('')
    +mtBibSrc('Calendrier des résultats de Nasdaq · bénéfice par action attendu · heures de New York');
}
// ── Les secteurs : les onze ETF sectoriels du S&P 500 en carte de performance ──
var MT_SECT=[['XLK','Technologie'],['XLC','Communication'],['XLY','Consommation cyclique'],['XLF','Finance'],['XLV','Santé'],['XLI','Industrie'],['XLE','Énergie'],['XLB','Matériaux'],['XLU','Services publics'],['XLRE','Immobilier'],['XLP','Consommation de base']];
function mtBibVar(sd){return sd&&sd.pc?(sd.p-sd.pc)/sd.pc*100:null}
function mtBibSecteurs(el,x,I,E,b){
  var r=I.r,S=MT_SECT.map(function(z){return {z:z,S:mtBibSpark(z[0],r.per)}}),ok=S.filter(function(s){return s.S.d});
  var tete=mtBibOutils(b,mtBibRail(b,'per',[['1J','1 J'],['5J','5 J'],['1M','1 M']],r.per,'Période'));
  if(!ok.length){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.every(function(s){return s.S.err}),'Yahoo ne répond pas.');return}
  var L=ok.map(function(s){return {z:s.z,v:mtBibVar(s.S.d)}}).sort(function(a,c){return (c.v||0)-(a.v||0)}),mx=Math.max.apply(null,L.map(function(s){return Math.abs(s.v||0)}).concat([.5]));
  if(x)x.innerHTML='<span class="mt-pil">'+L.filter(function(s){return s.v>0}).length+' sur '+L.length+' en hausse</span>';
  el.innerHTML=tete+'<div class="mt-se">'+L.map(function(s){var a=Math.min(1,Math.abs(s.v||0)/mx);
    return '<div class="mt-se-t '+mtSigne(s.v)+'" style="--mt-se-a:'+(.12+a*.55).toFixed(2)+'"><b>'+esc(s.z[1])+'</b><code>'+s.z[0]+'</code><em>'+mtPct(s.v)+'</em></div>'}).join('')+'</div>'
    +mtBibSrc('ETF sectoriels (State Street) · Yahoo · variation '+MT_PER_LIB[r.per]);
}
// ── Le tour du monde : Europe et Asie en un tableau ──
var MT_MONDE=[['^STOXX50E','Euro Stoxx 50','Europe'],['^GDAXI','DAX','Allemagne'],['^FCHI','CAC 40','France'],['^FTSE','FTSE 100','Royaume-Uni'],['^N225','Nikkei 225','Japon'],['^HSI','Hang Seng','Hong Kong'],['^KS11','Kospi','Corée'],['000001.SS','Shanghai','Chine'],['^TWII','Taïwan','Taïwan']];
function mtBibMonde(el,x,I,E,b){
  var r=I.r,S=MT_MONDE.map(function(z){return {z:z,S:mtBibSpark(z[0],r.per)}}),ok=S.filter(function(s){return s.S.d});
  var tete=mtBibOutils(b,mtBibRail(b,'per',[['1J','1 J'],['5J','5 J'],['1M','1 M']],r.per,'Période'));
  if(!ok.length){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.every(function(s){return s.S.err}),'Yahoo ne répond pas.');return}
  if(x)x.innerHTML='<span class="mt-pil">'+ok.filter(function(s){return mtBibVar(s.S.d)>0}).length+' sur '+ok.length+' en hausse</span>';
  el.innerHTML=tete+'<ul class="mt-mo2">'+ok.map(function(s){var v=mtBibVar(s.S.d),c=s.S.d.c;
    return '<li><span><b>'+esc(s.z[1])+'</b><small>'+esc(s.z[2])+' · '+esc(mtHM(s.S.d.maj))+'</small></span>'+mtSvgLigne(c,{w:120,h:26,coul:mtSigne(v)||'neutre',base:s.S.d.pc,survol:false,cls:'mt-mo2-sp'})
      +'<b>'+mtPx(s.S.d.p,s.S.d.p>=1000?0:2)+'</b><em class="'+mtSigne(v)+'">'+mtPct(v)+'</em></li>'}).join('')+'</ul>'
    +mtBibSrc('Yahoo · heure de Paris de la dernière cote · variation '+MT_PER_LIB[r.per]);
}
// ── La performance relative : chaque marché rebasé à 100 au début de la période ──
var MT_REL=[['NQ=F','NQ'],['ES=F','ES'],['YM=F','YM'],['RTY=F','RTY'],['^SOX','SOX'],['GC=F','Or'],['BTC-USD','Bitcoin'],['TLT','TLT'],['DX-Y.NYB','Dollar']];
var MT_REL_C=['#E6E8EE','#74B2F8','#C2B5FD','#FDBDD7','#8990A3','#A852F1','#FD6CD4','#9E7E60','#DCDFE5'];
function mtBibRelBascule(b,s){var P=mtPref(),I=P.biblio[b];if(!I)return;var L=I.r.syms.slice(),i=L.indexOf(s);if(i>=0){if(L.length<=2)return;L.splice(i,1)}else L.push(s);I.r.syms=L;mtGarder();mtRendreBloc(b)}
// Les marchés comparés, du meilleur au moins bon, et la pastille « En tête : … ».
function mtBibRelListe(R,nom,coul){return R.map(function(z){return '<span><i style="background:'+coul(z.s)+'" aria-hidden="true"></i>'+esc(nom(z.s))+' <b class="'+mtSigne(z.fin)+'">'+mtPct(z.fin)+'</b></span>'}).join('')}
function mtBibRelatif(el,x,I,E,b){
  var r=I.r,u=r.u,intra=!!MT_UNI_INTRA[u],S=r.syms.map(function(s){return {s:s,S:mtBibSpark(s,u)}}),ok=S.filter(function(z){return z.S.d&&z.S.d.c.length>1});
  var chips='<div class="mt-bb-ch" role="group" aria-label="Les marchés comparés">'+MT_REL.map(function(z,i){var on=r.syms.indexOf(z[0])>=0;
    return '<button type="button" class="mt-chip'+(on?' on':'')+'" aria-pressed="'+on+'" style="--mt-c:'+MT_REL_C[i]+'" onclick="mtBibRelBascule(\''+b+'\',\''+z[0]+'\')"><i class="mt-pt" aria-hidden="true"></i>'+z[1]+'</button>'}).join('')+'</div>';
  var tete=mtBibOutils(b,mtUniRail('u',u,'mtBibRegler(\''+b+'\',\'u\',','Unité de temps du graphique'),chips);
  if(ok.length<2){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.every(function(z){return z.S.err}),'Yahoo ne répond pas.');return}
  var nom=function(s){var z=MT_REL.filter(function(q){return q[0]===s})[0];return z?z[1]:s},coul=function(s){var i=MT_REL.map(function(q){return q[0]}).indexOf(s);return MT_REL_C[i<0?0:i]};
  // Chaque marché part de 0 % à la première bougie affichée : d'abord les dernières (le graphique les montre), puis ce que
  // le glisser affiche (vue).
  var N=mtUniN(MTB.w),perf=function(c,a,z){return c[a][1]?c[z][1]/c[a][1]*100-100:0};
  var R=ok.map(function(z){var c=z.S.d.c;return {s:z.s,c:c,fin:perf(c,Math.max(0,c.length-N),c.length-1)}}).sort(function(a,c){return c.fin-a.fin});
  if(x)x.innerHTML='<span class="mt-pil">En tête : '+esc(nom(R[0].s))+'</span>';
  el.innerHTML=tete+'<div class="mt-rl">'+mtBibRelListe(R,nom,coul)+'</div>'
    +'<div class="mt-g"><div class="mt-g-c"></div><div class="mt-g-leg"></div></div>'
    +mtBibSrc('Yahoo · en % depuis la première bougie affichée (elle suit le glisser) · '+mtUniSrc(u,'mix')+' · heure de Paris');
  mtGraphe(el.querySelector('.mt-g-c'),{series:R.map(function(z){return {pts:z.c,coul:coul(z.s),nom:nom(z.s),epais:z.s==='NQ=F'?2.5:1.6}}),temps:intra?'heure':'jour',f:u==='1wk'?'S':'',
    fmt:function(v){return mtFr(v,2)},pct:true,leg:el.querySelector('.mt-g-leg'),unite:u,cle:b+'|rel|'+u,vue:function(info){
      var hote=document.getElementById('mt-c-'+b),l=hote&&hote.querySelector('.mt-rl');if(!l)return null;
      var R2=R.map(function(z,i){var B=info.series[i];return B?{s:z.s,fin:perf(z.c,B.a,B.z)}:null}).filter(Boolean).sort(function(a,c){return c.fin-a.fin});
      var h=mtBibRelListe(R2,nom,coul);if(l.innerHTML!==h)l.innerHTML=h;
      var px=document.getElementById('mt-x-'+b);if(px&&R2.length)px.innerHTML='<span class="mt-pil">En tête : '+esc(nom(R2[0].s))+'</span>';return null}});
}
// ── La corrélation glissante du NQ avec un autre marché (rendements quotidiens, 20 ou 60 séances) ──
var MT_COR=[['^TNX','le 10 ans'],['DX-Y.NYB','le dollar'],['^VIX','le VIX'],['GC=F','l’or'],['ES=F','l’ES'],['BTC-USD','le bitcoin']];
function mtCorrel(A,B,n){
  // Une clôture par jour (la dernière), les jours communs aux deux marchés, dans l'ordre.
  var M={},N={};A.forEach(function(p){M[p[0]]=p[1]});B.forEach(function(p){N[p[0]]=p[1]});
  var J=Object.keys(N).filter(function(d){return M[d]!=null}).sort().map(function(d){return [d,M[d],N[d]]});
  var R=[];for(var i=1;i<J.length;i++)if(J[i-1][1]>0&&J[i-1][2]>0)R.push([J[i][0],Math.log(J[i][1]/J[i-1][1]),Math.log(J[i][2]/J[i-1][2])]);
  var out=[];for(var k=n-1;k<R.length;k++){var W=R.slice(k-n+1,k+1),ma=0,mb=0;W.forEach(function(w){ma+=w[1];mb+=w[2]});ma/=n;mb/=n;
    var c=0,va=0,vb=0;W.forEach(function(w){c+=(w[1]-ma)*(w[2]-mb);va+=(w[1]-ma)*(w[1]-ma);vb+=(w[2]-mb)*(w[2]-mb)});
    out.push([R[k][0],va&&vb?Math.round(c/Math.sqrt(va*vb)*1000)/1000:0])}
  return out;
}
function mtBibCorrel(el,x,I,E,b){
  var r=I.r,A=mtBibSerie('NQ=F',r.per),B=mtBibSerie(r.avec,r.per),nm=MT_COR.filter(function(z){return z[0]===r.avec})[0][1];
  var tete=mtBibOutils(b,mtBibRail(b,'avec',MT_COR.map(function(z){return [z[0],z[1].replace(/^l[ea’'] ?/,'').replace(/^./,function(c){return c.toUpperCase()})]}),r.avec,'Face à')
    +mtBibRail(b,'fen',[['20','20 séances'],['60','60 séances']],String(r.fen),'Fenêtre')+mtBibRail(b,'per',[['6M','6 M'],['1A','1 A']],r.per,'Période'));
  if(!A.d||!B.d){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(A.err||B.err,'Yahoo ne répond pas.');return}
  var jour=function(S){return S.d.b.map(function(z){return [mtParts(z[0],'America/New_York').iso,z[4]]})};
  var C=mtCorrel(jour(A),jour(B),r.fen);
  if(C.length<2){el.innerHTML=tete+mtVide('Pas assez de séances communes');return}
  var v=C[C.length-1][1],lec=Math.abs(v)<.2?'bougent sans lien net':v>0?(v>.6?'bougent fortement ensemble':'bougent plutôt ensemble'):(v<-.6?'bougent fortement en sens contraire':'bougent plutôt en sens contraire');
  if(x)x.innerHTML='<span class="mt-pil">'+mtFr(v,2)+'</span>';
  el.innerHTML=tete+'<div class="mt-ac-h"><b class="mt-ac-p">'+(v>0?'+':v<0?'−':'')+mtFr(Math.abs(v),2)+'</b><small>sur les '+r.fen+' dernières séances : le NQ et '+esc(nm)+' '+lec+'</small></div>'
    +'<div class="mt-g"><div class="mt-g-c"></div><div class="mt-g-leg"></div></div>'
    +mtBibSrc('Corrélation des variations quotidiennes (Yahoo, clôtures) · +1 : ensemble, −1 : en sens contraire. Un constat sur le passé, pas une prévision.');
  mtGraphe(el.querySelector('.mt-g-c'),{series:[{pts:C,coul:mtCat('outils').c}],temps:'jour',fmt:function(v){return mtFr(v,2)},zero:true,leg:el.querySelector('.mt-g-leg')});
}
// ── Ta liste de cours ──
function mtBibListeRetirer(b,s){var P=mtPref(),I=P.biblio[b];if(!I||I.r.syms.length<=1)return;I.r.syms=I.r.syms.filter(function(z){return z!==s});mtGarder();mtRendreBloc(b)}
function mtBibListeAjouter(b,f){var s=mtSymNorme(f.s.value),P=mtPref(),I=P.biblio[b];if(!I)return;
  if(!mtSymValide(s)){f.s.setAttribute('aria-invalid','true');f.s.focus();return}
  if(I.r.syms.indexOf(s)<0&&I.r.syms.length<20)I.r.syms.push(s);mtGarder();mtRendreBloc(b);
  setTimeout(function(){var n=document.querySelector('#mt-b-'+b+' .mt-bb-f input');if(n)try{n.focus({preventScroll:true})}catch(_){}},0)}
function mtBibListe(el,x,I,E,b){
  var r=I.r,S=r.syms.map(function(s){return {s:s,S:mtBibSpark(s,'1J')}});
  var regl='<form class="mt-bb-f" onsubmit="event.preventDefault();mtBibListeAjouter(\''+b+'\',this)"><label><span>Ajouter un marché</span><input type="text" name="s" placeholder="NQ, AAPL, EURUSD=X, ^VIX…" autocomplete="off" spellcheck="false" maxlength="20" data-mf="sym"></label>'
    +'<button type="submit" class="mt-bt">'+mtIco('plus')+'Ajouter</button></form>'
    +'<div class="mt-bb-ch" role="group" aria-label="Retirer un marché">'+r.syms.map(function(s){return '<span class="mt-chip">'+esc(s)+'<button type="button" onclick="mtBibListeRetirer(\''+b+'\',\''+esc(s)+'\')" aria-label="Retirer '+esc(s)+'">'+mtIco('x')+'</button></span>'}).join('')+'</div>';
  var tete=mtBibOutils(b,'',regl),ok=S.filter(function(z){return z.S.d});
  if(!ok.length){if(x)x.innerHTML='';el.innerHTML=tete+mtAttente(S.every(function(z){return z.S.err}),'Yahoo ne répond pas.');return}
  if(x)x.innerHTML='<span class="mt-pil">'+ok.filter(function(z){return mtBibVar(z.S.d)>0}).length+' sur '+ok.length+' en hausse</span>';
  el.innerHTML=tete+'<ul class="mt-mo2">'+S.map(function(z){var d=z.S.d;if(!d)return '<li class="vide"><span><b>'+esc(z.s)+'</b><small>'+(z.S.err?'introuvable ou muet':'chargement…')+'</small></span></li>';var v=mtBibVar(d);
    return '<li><span><b>'+esc(z.s)+'</b><small>'+esc(d.nom||'')+'</small></span>'+mtSvgLigne(d.c,{w:120,h:26,coul:mtSigne(v)||'neutre',base:d.pc,survol:false,cls:'mt-mo2-sp'})
      +'<b>'+mtPx(d.p,d.p>=1000?2:d.p>=10?2:4)+'</b><em class="'+mtSigne(v)+'">'+mtPct(v)+'</em></li>'}).join('')+'</ul>'
    +mtBibSrc('Yahoo · variation de la séance');
}
var MT_BT={actif:mtBibActif,rendement:mtBibRendement,courbe:mtBibCourbe,pente:mtBibPente,fedproba:mtBibFed,fedtraj:mtBibFed,macro:mtBibMacroBloc,pc:mtBibPc,fg:mtBibFg,
  terme:mtBibTerme,ndxmv:mtBibNdxMv,ndxlg:mtBibNdxLg,res100:mtBibRes,secteurs:mtBibSecteurs,monde:mtBibMonde,relatif:mtBibRelatif,correl:mtBibCorrel,liste:mtBibListe};
/* Un bloc de la bibliothèque se dessine d'abord à part (les graphiques attendent, mtGraphe) : s'il n'a pas changé
   depuis la dernière fois (même texte, mêmes séries), rien ne bouge — le graphique garde son réticule. */
function mtB_bib(el,x,b){
  var P=mtPref(),I=P.biblio[b],E=I&&mtBibEl(I.e);if(!E){el.innerHTML=mtVide('Élément introuvable');return}
  var f=MT_BT[E.type];if(!f){el.innerHTML=mtVide('Élément introuvable');return}
  var t=document.createElement('div');
  // La largeur du bloc : combien de bougies son graphique montrera à l'ouverture (les chiffres de départ en dépendent).
  MTB.w=el.clientWidth||MTB.w||0;
  f(t,x,I,E,b);
  var H=[].slice.call(t.querySelectorAll('.mt-g-c'));
  var sig=t.innerHTML+'|'+H.map(function(h){var o=h._g;return o?o.series.map(function(s){var p=s.pts;return p.length+':'+JSON.stringify(p[0])+JSON.stringify(p[p.length-1])+(s.type||'')}).join(',')+':'+o.base:''}).join(';');
  if(el._sig===sig&&el.firstChild&&!el.querySelector('.mt-g-c.att'))return;
  el._sig=sig;el.innerHTML='';while(t.firstChild)el.appendChild(t.firstChild);
  H.forEach(function(h){if(h._g){var o=h._g;h._g=null;mtGraphe(h,o)}});
}

/* ══════════ Ajouter, retirer ══════════ */
function mtBibCle(){var k;do{k='bib-'+Math.random().toString(36).slice(2,9)}while(mtPref().biblio[k]);return k}
function mtBibAjouter(id){
  var E=mtBibEl(id);if(!E)return null;
  var P=mtPref(),k=mtBibCle();
  P.biblio[k]={e:id,r:mtBibReglages(E,{}),n:Date.now()};
  // Il arrive en bas de la colonne la moins haute (en colonne : tout en bas), puis tout se tasse.
  ['mur','colonne'].forEach(function(f){var D=P[f],n=f==='colonne'?1:12,w=Math.min(n,mtBibLargeur(k)),vis=D.blocs.filter(function(o){return D.caches.indexOf(o.b)<0});
    var bas=function(x){var y=0;vis.forEach(function(o){if(o.x<x+w&&x<o.x+o.w)y=Math.max(y,o.y+o.h)});return y};
    var best=0,by=Infinity;for(var x=0;x+w<=n;x+=w){var y=bas(x);if(y<by){by=y;best=x}}
    D.blocs.push({b:k,x:best,y:by+.5,w:w,h:30,auto:true});mtTasser(D.blocs.filter(function(o){return D.caches.indexOf(o.b)<0}))});
  mtGarder();MT.cartePosee='';
  if(MT.ouvert){mtGrille();if(MT.edition)mtEditRendre()}
  MTB.ajoutes.push(k);
  MTB.msg='« '+mtBibTitre(P.biblio[k],E)+' » est dans ta salle.';
  if(MTB.ouvert){mtBibCarteMaj(id);mtBibMsg()}
  return k;
}
function mtBibOter(b){
  var P=mtPref();if(!P.biblio[b])return;delete P.biblio[b];
  ['mur','colonne'].forEach(function(f){var D=P[f];D.blocs=D.blocs.filter(function(o){return o.b!==b});D.caches=D.caches.filter(function(c){return c!==b});mtTasser(D.blocs.filter(function(o){return D.caches.indexOf(o.b)<0}))});
  if(MTB.regl===b)MTB.regl=null;
  mtGarder();MT.cartePosee='';if(MT.ouvert){mtGrille();if(MT.edition)mtEditRendre()}
}
function mtBibRetirer(b){
  var B=mtBibInfo(b);if(!B)return;
  var fin=function(ok){if(ok)mtBibOter(b)};
  if(typeof jdConfirmer==='function')jdConfirmer({titre:'Retirer « '+B.t+' » de ta salle ?',texte:'Ses réglages partent avec lui. Tu pourras le reprendre dans la bibliothèque.',ok:'Retirer',annuler:'Garder',danger:true}).then(fin);
  else fin(true);
}

/* ══════════ La bibliothèque ══════════ */
function mtSansAccent(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ')}
function mtBibFiltre(){
  var q=mtSansAccent(MTB.q).trim().split(/\s+/).filter(Boolean);
  return MT_BIB.filter(function(E){
    if(!q.length)return true;
    var h=mtSansAccent([E.t,E.s,E.q,E.sym||'',mtCat(E.cat).nom,E.sg||''].join(' '));
    return q.every(function(w){return h.indexOf(w)>=0});
  });
}
function mtBibOuvrir(){
  if(!MT.ouvert)return;
  var m=document.getElementById('mt');if(!m)return;
  var o=document.getElementById('mt-bib');
  if(!o){o=document.createElement('div');o.id='mt-bib';o.className='mt-bib-ov';m.appendChild(o)}
  MTB.ouvert=true;MTB.retour=document.activeElement;MTB.ajoutes=[];MTB.msg='';
  ['mt-barre','mt-tick','mt-edit','mt-grille'].forEach(function(id){var e=document.getElementById(id);if(e)e.inert=true});
  o.innerHTML='<div class="mt-bib-p" role="dialog" aria-modal="true" aria-labelledby="mt-bib-t" onkeydown="mtBibPiege(event)">'
    +'<header class="mt-bib-h"><span class="mt-bib-i">'+mtIco('livre')+'</span><div><h2 id="mt-bib-t">La bibliothèque</h2>'
      +'<p>'+MT_BIB.length+' éléments : graphiques, macro, micro et outils. Chacun devient un bloc de ta salle, à poser où tu veux.</p></div>'
      +'<button type="button" class="mt-bt rond mt-bib-x" onclick="mtBibFermer()" aria-label="Fermer la bibliothèque (Échap)" data-tip="Fermer (Échap)">'+mtIco('x')+'</button></header>'
    +'<div class="mt-bib-q">'+mtIco('loupe')+'<input type="text" id="mt-bib-q" role="searchbox" aria-label="Chercher dans la bibliothèque" placeholder="Chercher : NQ, CPI, 10 ans, or, Nvidia, put / call…" autocomplete="off" spellcheck="false" oninput="mtBibChercher(this.value)" value="'+esc(MTB.q)+'">'
      +'<button type="button" class="mt-bib-qx" onclick="mtBibChercher(\'\');var i=document.getElementById(\'mt-bib-q\');i.value=\'\';i.focus()" aria-label="Effacer la recherche"'+(MTB.q?'':' hidden')+'>'+mtIco('x')+'</button></div>'
    +'<div class="mt-bib-cats" id="mt-bib-cats" role="tablist" aria-label="Catégories" onkeydown="mtBibCatTouche(event)"></div>'
    +'<div class="mt-bib-sous" id="mt-bib-sous"></div>'
    +'<div class="mt-bib-g" id="mt-bib-g" role="tabpanel" aria-labelledby="mt-bib-t" tabindex="-1"></div>'
    +'<div class="mt-bib-msg" id="mt-bib-msg" role="status" aria-live="polite"></div>'
  +'</div>';
  o.hidden=false;o.classList.remove('sort');void o.offsetWidth;o.classList.add('on');
  document.documentElement.classList.add('mt-bib-on');
  mtBarre();mtBibRendre();
  setTimeout(function(){var q=document.getElementById('mt-bib-q');if(q)try{q.focus({preventScroll:true})}catch(_){}},30);
}
function mtBibFermer(){
  if(!MTB.ouvert)return;
  MTB.ouvert=false;MTB.regl=null;
  if(MTB.obs){MTB.obs.disconnect();MTB.obs=null}
  var o=document.getElementById('mt-bib');
  ['mt-barre','mt-tick','mt-edit','mt-grille'].forEach(function(id){var e=document.getElementById(id);if(e)e.inert=false});
  document.documentElement.classList.remove('mt-bib-on');
  if(o){o.classList.add('sort');o.classList.remove('on');setTimeout(function(){if(!MTB.ouvert){o.hidden=true;o.innerHTML='';o.classList.remove('sort')}},200)}
  mtBarre();
  // Ce qu'on vient d'ajouter : la salle va au dernier, qui s'allume ; sinon le focus revient au bouton.
  var der=MTB.ajoutes.filter(function(k){return document.getElementById('mt-b-'+k)}).pop();
  if(der)setTimeout(function(){mtAller(der)},60);
  else{var r=document.querySelector('#mt .mt-bib-b');if(r)try{r.focus({preventScroll:true})}catch(_){}}
}
// Échap : la bibliothèque se ferme, ou le panneau de réglages d'un bloc.
function mtBibEchap(){
  if(MTB.ouvert){mtBibFermer();return true}
  if(MTB.regl){var b=MTB.regl;MTB.regl=null;mtRendreBloc(b);var r=mtBibRegleBouton(b);if(r)try{r.focus({preventScroll:true})}catch(_){}return true}
  return false;
}
// Le focus reste dans le panneau.
function mtBibPiege(e){
  if(e.key!=='Tab')return;
  var F=[].filter.call(e.currentTarget.querySelectorAll('button:not([disabled]),input,[tabindex="0"]'),function(n){return n.offsetParent!==null&&!n.closest('[hidden]')});
  if(!F.length)return;var a=F[0],z=F[F.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
}
function mtBibChercher(v){MTB.q=v||'';var x=document.querySelector('.mt-bib-qx');if(x)x.hidden=!MTB.q;mtBibRendre(true)}
function mtBibCatChoisir(c){MTB.cat=c;MTB.sous='';mtBibRendre();var n=document.querySelector('#mt-bib-cats [data-c="'+c+'"]');if(n)try{n.focus({preventScroll:true})}catch(_){}}
function mtBibSous(s){MTB.sous=MTB.sous===s?'':s;mtBibRendre()}
function mtBibCatTouche(e){
  var L=[].slice.call(document.querySelectorAll('#mt-bib-cats [role="tab"]')),i=L.indexOf(document.activeElement),j=-1;if(i<0)return;
  if(e.key==='ArrowRight')j=(i+1)%L.length;else if(e.key==='ArrowLeft')j=(i-1+L.length)%L.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=L.length-1;else return;
  e.preventDefault();mtBibCatChoisir(L[j].dataset.c);
}
function mtBibRendre(saisie){
  if(!MTB.ouvert)return;
  var F=mtBibFiltre(),n=function(c){return F.filter(function(E){return c==='tout'||E.cat===c}).length};
  if(MTB.cat!=='tout'&&!n(MTB.cat)&&saisie)MTB.cat='tout';
  var cats=document.getElementById('mt-bib-cats');
  cats.innerHTML=[{id:'tout',nom:'Tout',c:'#DCDFE5',cp:30,i:'livre'}].concat(MT_CATS).map(function(c){var on=MTB.cat===c.id,k=n(c.id);
    return '<button type="button" role="tab" aria-selected="'+on+'" tabindex="'+(on?0:-1)+'" data-c="'+c.id+'" class="mt-bib-c'+(on?' on':'')+(k?'':' vide')+'" style="--mt-c:'+c.c+';--mt-cp:'+c.cp+'%" onclick="mtBibCatChoisir(\''+c.id+'\')">'
      +(c.id==='tout'?'':'<i class="mt-pt" aria-hidden="true"></i>')+esc(c.nom)+'<em>'+k+'</em></button>'}).join('');
  var C=mtCat(MTB.cat),sous=document.getElementById('mt-bib-sous');
  sous.innerHTML=MTB.cat!=='tout'&&C.sous?C.sous.map(function(s){var on=MTB.sous===s[0];return '<button type="button" class="mt-chip'+(on?' on':'')+'" aria-pressed="'+on+'" style="--mt-c:'+C.c+'" onclick="mtBibSous(\''+s[0]+'\')">'+s[1]+'</button>'}).join(''):'';
  sous.hidden=!sous.innerHTML;
  var L=F.filter(function(E){return (MTB.cat==='tout'||E.cat===MTB.cat)&&(!MTB.sous||E.sg===MTB.sous)});
  var g=document.getElementById('mt-bib-g');
  // Rangées par catégorie quand on voit tout, une grille sinon.
  var groupes=MTB.cat==='tout'?MT_CATS.map(function(c){return {c:c,L:L.filter(function(E){return E.cat===c.id})}}).filter(function(z){return z.L.length}):[{c:C,L:L}];
  g.innerHTML=L.length?groupes.map(function(z){return (MTB.cat==='tout'?'<h3 class="mt-bib-gt" style="--mt-c:'+z.c.c+'"><i class="mt-pt" aria-hidden="true"></i>'+esc(z.c.nom)+'<em>'+z.L.length+'</em></h3>':'')
      +'<div class="mt-bib-l">'+z.L.map(mtBibCarte).join('')+'</div>'}).join('')
    :mtVide('Rien ne correspond à « '+esc(MTB.q)+' »','Essaie un symbole (NQ, ^VIX), un indicateur (CPI, emploi) ou un thème (taux, or, Asie).');
  g.scrollTop=0;
  mtBibObserver();mtBibMsg();
}
function mtBibCarte(E){
  var C=mtCat(E.cat),n=mtBibCombien(E.id);
  return '<article class="mt-bc" data-e="'+E.id+'" style="--mt-c:'+C.c+';--mt-cp:'+C.cp+'%">'
    +'<header><span class="mt-bc-i">'+mtIco(E.i||C.i)+'</span><div><h4>'+esc(E.t)+'</h4><small>'+esc(E.s)+'</small></div></header>'
    +'<div class="mt-bc-ap" data-ap="'+E.id+'">'+mtBibApercu(E)+'</div>'
    +'<p class="mt-bc-ph">'+esc(E.ph)+'</p>'
    +'<footer>'+mtBibCartePied(E,n)+'</footer></article>';
}
function mtBibCartePied(E,n){
  return '<button type="button" class="mt-bt mt-bc-aj" data-mf="aj-'+E.id+'" onclick="mtBibAjouter(\''+E.id+'\')" aria-label="'+esc((n?'Ajouter encore « ':'Ajouter « ')+E.t+' » à ta salle')+'">'+mtIco('plus')+(n?'Ajouter encore':'Ajouter')+'</button>'
    +(n?'<span class="mt-bc-d">'+mtIco('ok')+'Déjà dans ta salle'+(n>1?' ×'+n:'')+'</span><button type="button" class="mt-lien mt-bc-voir" onclick="mtBibVoir(\''+E.id+'\')">Voir</button>':'');
}
function mtBibCarteMaj(id){
  var c=document.querySelector('#mt-bib-g .mt-bc[data-e="'+id+'"]');if(!c)return;var E=mtBibEl(id);
  var ae=document.activeElement&&c.contains(document.activeElement);
  c.querySelector('footer').innerHTML=mtBibCartePied(E,mtBibCombien(id));
  if(ae){var b=c.querySelector('.mt-bc-aj');if(b)try{b.focus({preventScroll:true})}catch(_){}}
}
function mtBibMsg(){var m=document.getElementById('mt-bib-msg');if(!m)return;
  var der=MTB.ajoutes[MTB.ajoutes.length-1];
  m.innerHTML=MTB.msg?'<span>'+mtIco('ok')+esc(MTB.msg)+'</span>'+(der?'<button type="button" class="mt-lien" onclick="mtBibVoirCle(\''+der+'\')">Voir dans la salle</button>':''):'';
  m.classList.toggle('on',!!MTB.msg);
}
function mtBibVoir(id){var P=mtPref(),L=Object.keys(P.biblio).filter(function(k){return P.biblio[k].e===id});if(L.length)mtBibVoirCle(L[L.length-1])}
function mtBibVoirCle(k){MTB.ajoutes=[k];mtBibFermer()}

/* ── Les aperçus des cartes : demandés quand la carte paraît, redessinés quand la donnée arrive ── */
function mtBibApercuCle(E){
  var t=E.type;
  if(t==='actif')return E.libre||E.choix?'':'k:5J:'+E.sym;
  if(t==='rendement'||t==='courbe'||t==='pente')return 'oblig';
  if(t==='fedproba'||t==='fedtraj')return 'fed';
  if(t==='macro'||t==='pc'||t==='fg')return 'm:'+E.mac;
  if(t==='ndxmv'||t==='ndxlg')return 'ndx';
  if(t==='res100')return 'res100';
  if(t==='terme')return 'k:1M:^VIX';
  if(t==='secteurs')return 'k:1J:XLK';
  if(t==='monde')return 'k:1J:^GDAXI';
  if(t==='relatif')return 'k:1M:NQ=F';
  if(t==='liste')return 'k:1J:NQ=F';
  return '';
}
function mtBibApercuDemande(E){
  var t=E.type;
  if(t==='actif'&&!E.libre&&!E.choix)mtBibSpark(E.sym,'5J');
  else if(t==='macro'||t==='pc'||t==='fg')mtBibMacro(E.mac);
  else if(t==='ndxmv'||t==='ndxlg')mtBibNdx();
  else if(t==='res100')mtBibRes100();
  else if(t==='terme')MT_TERME.forEach(function(z){mtBibSpark(z[0],'1M')});
  else if(t==='secteurs')MT_SECT.forEach(function(z){mtBibSpark(z[0],'1J')});
  else if(t==='monde')MT_MONDE.slice(0,6).forEach(function(z){mtBibSpark(z[0],'1J')});
  else if(t==='relatif')['NQ=F','ES=F','YM=F','RTY=F'].forEach(function(s){mtBibSpark(s,'1M')});
  else if(t==='liste')['NQ=F','ES=F','^VIX','^TNX'].forEach(function(s){mtBibSpark(s,'1J')});
  else if(t==='courbe'||t==='pente')mtHisto('1A');
}
function mtBibApVal(v,cls){return '<b class="mt-bc-v '+(cls||'')+'">'+v+'</b>'}
function mtBibKo(){return '<span class="mt-bc-ko">Aperçu indisponible pour le moment</span>'}
function mtBibApercu(E){
  var t=E.type,att='<span class="mt-bc-att" aria-hidden="true"></span><b class="mt-bc-v gris">…</b>';
  if(t==='actif'){
    if(E.libre||E.choix)return '<span class="mt-bc-art">'+mtIco(E.i)+'</span>'+mtBibApVal(E.libre?'Ton symbole':'Ton choix','gris');
    var S=MTB.spark[E.sym+'|5J'];if(!S||!S.d)return S&&S.err?mtBibKo():att;
    var v=mtBibVar(S.d),sg=E.prix?mtSigne(v):'';
    return mtSvgLigne(S.d.c,{w:160,h:40,coul:sg||'neutre',survol:false,cls:'mt-bc-sp'})+'<span class="mt-bc-vv"><b>'+mtPx(S.d.p,E.dec!=null?E.dec:2)+'</b><em class="'+sg+'">'+mtPct(v)+' <small>5 j</small></em></span>';
  }
  if(t==='rendement'){var q=MT.oblig.d&&MT.oblig.d.taux&&MT.oblig.d.taux[E.k];if(!q)return MT.oblig.err?mtBibKo():att;
    var d=q.pc!=null?(q.p-q.pc)*100:null;return mtSvgLigne(q.s5&&q.s5.length>1?q.s5:q.s,{w:160,h:40,coul:'bloc',survol:false,cls:'mt-bc-sp'})+'<span class="mt-bc-vv"><b>'+mtTx(q.p,3)+'</b><em>'+(d==null?'':mtPb(d))+'</em></span>'}
  if(t==='courbe'){var H=MT.histo['1A'];if(!H||!H.d)return att;var C=H.d.courbe,de=C.mat.indexOf('3 M');
    return mtSvgLigne(C.der.v.slice(de).map(function(v,i){return [i,v]}),{w:160,h:40,coul:'bloc',survol:false,cls:'mt-bc-sp'})+'<span class="mt-bc-vv"><b>'+mtTx(C.der.v[C.mat.indexOf('10 A')],2)+'</b><em>10 ans</em></span>'}
  if(t==='pente'){var Sp=mtOblPenteSerie(E.a,E.b);if(!Sp||!Sp.length)return att;var e=Sp[Sp.length-1][1];
    return mtSvgLigne(Sp,{w:160,h:40,coul:'bloc',zero:true,survol:false,cls:'mt-bc-sp'})+'<span class="mt-bc-vv"><b class="'+(e<0?'inv':'')+'">'+mtPb(e)+'</b><em>'+(e<0?'inversée':'sur un an')+'</em></span>'}
  if(t==='fedproba'||t==='fedtraj'){var r=MT.fed.d&&mtFedReunions(Date.now())[0];if(!r)return MT.fed.err?mtBibKo():att;var top=mtFedTop(r);
    return t==='fedproba'?'<span class="mt-bc-f3">'+MT_FED_K.map(function(k){var p=r[k[0]]||0;return p>=.005?'<i class="'+k[0]+'" style="flex-grow:'+p.toFixed(3)+'"></i>':''}).join('')+'</span><span class="mt-bc-vv"><b>'+mtProba(r[top[0]])+'</b><em>'+top[1].toLowerCase()+' · '+esc(mtDateC(r.date))+'</em></span>'
      :mtSvgLigne(mtFedReunions(Date.now()).slice(0,8).map(function(z,i){return [i,z.taux]}),{w:160,h:40,coul:'bloc',survol:false,cls:'mt-bc-sp'})+'<span class="mt-bc-vv"><b>'+mtTx(mtFedReunions(Date.now()).slice(0,8).pop().taux)+'</b><em>dans 8 réunions</em></span>'}
  if(t==='macro'||t==='pc'||t==='fg'){var M=MTB.macro[E.mac];if(!M||!M.d)return M&&M.err?mtBibKo():att;
    var Md=mtMacroDef(E.mac),vue=Md.vues[0],V=mtMacSerie(M.d.pts,M.d.f,vue),L=V.slice(-24),der=L[L.length-1];
    var val=t==='fg'?Math.round(M.d.extra.score)+' · '+(MT_FG_NOTE[M.d.extra.note]||''):mtMacFmt(der[1],Md.u,vue);
    return (vue==='niv'?mtSvgLigne(L,{w:160,h:40,coul:'neutre',survol:false,cls:'mt-bc-sp'}):mtBibMiniBarres(L))+'<span class="mt-bc-vv"><b>'+esc(val)+'</b><em>'+esc(t==='fg'?'sur 100':mtPeriode(der[0],M.d.f))+'</em></span>'}
  if(t==='ndxmv'||t==='ndxlg'){var N=MTB.ndx.d;if(!N)return MTB.ndx.err?mtBibKo():att;
    return '<span class="mt-bc-lg"><i class="pos" style="flex-grow:'+N.hausse+'"></i><i class="neg" style="flex-grow:'+N.baisse+'"></i></span><span class="mt-bc-vv"><b>'+N.hausse+' / '+N.baisse+'</b><em>en hausse / en baisse</em></span>'}
  if(t==='res100'){var Rr=MTB.res100.d;if(!Rr)return MTB.res100.err?mtBibKo():att;
    return '<span class="mt-bc-art">'+mtIco('agenda')+'</span><span class="mt-bc-vv"><b>'+Rr.resultats.length+'</b><em>publications · '+esc(Rr.resultats.slice(0,3).map(function(z){return z.sym}).join(', '))+'</em></span>'}
  if(t==='terme'){var T1=MT_TERME.map(function(z){var s=MTB.spark[z[0]+'|1M'];return s&&s.d?s.d.p:null}).filter(function(v){return v!=null});if(T1.length<3)return att;
    return mtSvgLigne(T1.map(function(v,i){return [i,v]}),{w:160,h:40,coul:'bloc',survol:false,cls:'mt-bc-sp'})+'<span class="mt-bc-vv"><b>'+mtFr(T1[0],1)+' → '+mtFr(T1[T1.length-1],1)+'</b><em>1 jour → 1 an</em></span>'}
  if(t==='secteurs'||t==='monde'){var Ls=(t==='secteurs'?MT_SECT:MT_MONDE.slice(0,6)).map(function(z){var s=MTB.spark[z[0]+'|1J'];return s&&s.d?{z:z,v:mtBibVar(s.d)}:null}).filter(Boolean);if(!Ls.length)return att;
    return '<span class="mt-bc-tu">'+Ls.slice(0,t==='secteurs'?11:6).map(function(s){return '<i class="'+mtSigne(s.v)+'" data-tip="'+esc((s.z[1]||s.z[0])+' : '+mtPct(s.v))+'">'+esc(t==='secteurs'?s.z[0]:s.z[1].split(' ')[0])+'</i>'}).join('')+'</span>'}
  if(t==='relatif'){var Rl=['NQ=F','ES=F','YM=F','RTY=F'].map(function(s){var z=MTB.spark[s+'|1M'];return z&&z.d?{s:s,v:mtBibVar(z.d)}:null}).filter(Boolean);if(Rl.length<2)return att;
    return '<span class="mt-bc-tu">'+Rl.map(function(z){return '<i class="'+mtSigne(z.v)+'">'+z.s.replace('=F','')+' '+mtPct(z.v,1)+'</i>'}).join('')+'</span>'}
  if(t==='liste'){var Li=['NQ=F','ES=F','^VIX','^TNX'].map(function(s){var z=MTB.spark[s+'|1J'];return z&&z.d?{s:s,v:mtBibVar(z.d)}:null}).filter(Boolean);if(!Li.length)return att;
    return '<span class="mt-bc-tu">'+Li.map(function(z){return '<i class="'+mtSigne(z.v)+'">'+esc(z.s.replace('=F',''))+' '+mtPct(z.v,1)+'</i>'}).join('')+'</span>'}
  return '<span class="mt-bc-art">'+mtIco(E.i||'outil')+'</span>'+mtBibApVal(t==='correl'?'NQ face au 10 ans, au dollar, au VIX':'','gris');
}
// Des barres autour de zéro (une variation) : au-dessus en gris clair, en dessous en gris acier — une série macro reste neutre.
function mtBibMiniBarres(L){
  var V=L.map(function(p){return p[1]}),mx=Math.max.apply(null,V.concat([0])),mn=Math.min.apply(null,V.concat([0])),rg=(mx-mn)||1,H=40,W=160,n=L.length,bw=W/n;
  var y=function(v){return (2+(mx-v)/rg*(H-4))},z=y(0);
  return '<svg class="mt-bc-b" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
    +L.map(function(p,i){var a=y(p[1]),h=Math.max(1,Math.abs(a-z));return '<rect class="'+(p[1]<0?'n':'')+'" x="'+(i*bw+bw*.18).toFixed(1)+'" width="'+(bw*.64).toFixed(1)+'" y="'+Math.min(a,z).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="1"/>'}).join('')
    +'<line x1="0" x2="'+W+'" y1="'+z.toFixed(1)+'" y2="'+z.toFixed(1)+'"/></svg>';
}
function mtBibObserver(){
  if(MTB.obs){MTB.obs.disconnect();MTB.obs=null}
  var g=document.getElementById('mt-bib-g');if(!g)return;
  var voir=function(c){if(c._vu)return;c._vu=1;var E=mtBibEl(c.dataset.e);if(E)mtBibApercuDemande(E)};
  if(typeof IntersectionObserver!=='function'){g.querySelectorAll('.mt-bc').forEach(voir);return}
  MTB.obs=new IntersectionObserver(function(L){L.forEach(function(x){if(x.isIntersecting)voir(x.target)})},{root:g,rootMargin:'240px 0px'});
  g.querySelectorAll('.mt-bc').forEach(function(c){MTB.obs.observe(c)});
}
function mtBibApercusMaj(k,G){
  var g=document.getElementById('mt-bib-g');if(!g)return;
  g.querySelectorAll('.mt-bc-ap').forEach(function(a){
    var E=mtBibEl(a.dataset.ap);if(!E)return;var c=mtBibApercuCle(E);if(!c)return;
    var touche=c===k||(k==='histo'&&c==='oblig')||(k==='m'&&G&&G.indexOf(c.slice(2))>=0)||(/^k:/.test(k)&&c.indexOf(k+':')===0&&(!G||G.indexOf(c.split(':')[2])>=0))
      ||(/^k:/.test(k)&&(E.type==='terme'||E.type==='secteurs'||E.type==='monde'||E.type==='relatif'||E.type==='liste'));
    if(touche)a.innerHTML=mtBibApercu(E);
  });
}

/* ── La salle s'ouvre, se ferme ; chaque minute, les blocs relisent ce qui a vieilli ── */
function mtBibSalle(on){
  if(!on){mtGrapheNettoyer(true);if(MTB.ouvert)mtBibFermer();MTB.regl=null;return}
}
function mtBibAvantGrille(){setTimeout(function(){mtGrapheNettoyer()},0)}
function mtBibMinute(){
  var P=mtPref();
  Object.keys(P.biblio).forEach(function(b){
    if(!document.getElementById('mt-b-'+b))return;
    var I=P.biblio[b],E=mtBibEl(I.e),r=I.r;if(!E)return;
    // Relire ce qui a vieilli : le bloc se redessine quand la donnée arrive (mtBibDep), seulement si elle a changé.
    if(E.type==='actif')mtBibSerie(r.sym||E.sym,r.u);
    else if(E.type==='macro'||E.type==='pc'||E.type==='fg')mtBibMacro(E.mac);
    else if(E.type==='ndxmv'||E.type==='ndxlg')mtBibNdx();
    else if(E.type==='res100')mtBibRes100();
    else if(E.type==='correl'){mtBibSerie('NQ=F',r.per);mtBibSerie(r.avec,r.per)}
    else if(E.type==='terme')MT_TERME.forEach(function(z){mtBibSpark(z[0],'1M')});
    else if(E.type==='secteurs')MT_SECT.forEach(function(z){mtBibSpark(z[0],r.per)});
    else if(E.type==='monde')MT_MONDE.forEach(function(z){mtBibSpark(z[0],r.per)});
    else if(E.type==='relatif')r.syms.forEach(function(s){mtBibSpark(s,r.u)});
    else if(E.type==='liste')r.syms.forEach(function(s){mtBibSpark(s,'1J')});
    else if(E.type==='rendement'){if(MT_UNI_INTRA[r.u])mtOblUnite(E.k,r.u);else mtHisto(r.u==='1wk'?'10A':'2A')}
    else if(E.type==='courbe'||E.type==='pente')mtHisto(r.per==='5A'?'5A':'1A');
    if(MTB.regl!==b)mtRendreBloc(b);
  });
}
