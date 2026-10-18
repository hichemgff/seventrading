// Le trader de démonstration du mode Swing, en plus riche (18 octobre 2026), pour les sections adaptées au swing
// (outils/swing/sw-*.js : la comptabilité, le coffre, les statistiques, le calendrier, les objectifs, la Discipline,
// l'Empire, le Mode Trading, la Communauté, le comparateur, Cycles, l'onboarding, la visite guidée).
// À évaluer APRÈS SW_DONNEES de swdemo.mjs (même heure : le vendredi 16 octobre 2026, 15:20 à Paris) :
//   await p.evaluate(SW_DONNEES); await p.evaluate(SW_PLUS);
// Il ajoute à Thomas :
// - les modes de ses comptes : les deux Apex « Les deux », le Topstep et le TPT « Swing » ; trois comptes de plus — un
//   Tradeify 50K financé « Swing » (TRD-1-F), un Lucid 50K challenge « Scalping » (LUC-1-C) et un MyFundedFutures 50K
//   financé « Scalping » (MFF-1-F), avec leurs séances de scalping ;
// - douze positions clôturées de plus (f5 → f16, du 3 août au 14 octobre 2026 : des cibles, des stops, une thèse
//   invalidée, des sorties à la main, un stop remonté au point mort, des week-ends gardés, une action hors compte), soit
//   seize clôturées et quatre ouvertes ; leurs séances swing sont posées dans les comptes (swcSync) ;
// - la comptabilité : l'achat de chaque compte (sept dépenses qui nomment leur compte), une dépense sans compte et sans
//   mode (« Données de marché » : d'aucun mode, dans « Tout » seulement), une dépense sans compte écrite en mode Swing
//   (« Abonnement graphiques », mode:'swing') ; trois payouts reçus (MFF 50K, scalping ; TPT 50K et Tradeify 50K, swing).
// Ne change rien à SW_DONNEES : les tests d'avant (swing.mjs, swcomptes.mjs, apple / vert seul=swing) ne l'utilisent pas.
export const SW_PLUS=`(()=>{
  const d=getUserData(), A=d.accounts;
  const j=(x,pl)=>({date:x,pl:pl,notes:'',status:pl>0?'positive':pl<0?'negative':'',sessions:[],score:3});
  const acc=(firm,size,dd,ph,days,o)=>Object.assign({propFirm:firm,size:size,phase:ph,state:'active',createdAt:'2026-09-01',drawdown:dd,ddType:'eod',
    challenge:{target:size*0.06,days:ph==='challenge'?days:[]},funded:{target:250,days:ph==='funded'?days:[]}},o||{});
  A['APX-1-C'].mode='deux';A['APX-2-C'].mode='deux';A['TOP-1-C'].mode='swing';A['TPT-1-F'].mode='swing';
  A['TRD-1-F']=acc('Tradeify',50000,2000,'funded',[],{displayName:'Tradeify 50K',mode:'swing',createdAt:'2026-09-18'});
  A['LUC-1-C']=acc('Lucid',50000,2000,'challenge',[j('2026-10-01',350),j('2026-10-02',-120),j('2026-10-06',480)],{displayName:'Lucid 50K',mode:'scalping',createdAt:'2026-10-01'});
  A['MFF-1-F']=acc('MyFundedFutures',50000,2000,'funded',[j('2026-09-15',420),j('2026-09-16',310),j('2026-09-22',-90)],{displayName:'MFF 50K',mode:'scalping',createdAt:'2026-09-10'});
  const P=d.swing.positions;
  P.push(
    {id:'f5',sym:'MNQ',sens:'long',qty:1,comptes:['APX-1-C'],entree:27840,date:'2026-08-03',heure:'15:45',stop:27500,stop0:27500,cibles:[28400],these:'Cassure du range de juillet.',invalid:'une clôture sous 27 500',stops:[],ferme:{prix:28390,date:'2026-08-07',heure:'20:30',motif:'cible'}},
    {id:'f6',sym:'MNQ',sens:'short',qty:1,comptes:['APX-2-C'],entree:28420,date:'2026-08-10',heure:'16:00',stop:28700,stop0:28700,cibles:[27900],these:'Rejet du plus haut de la semaine.',invalid:'au-dessus de 28 700',stops:[],ferme:{prix:28700,date:'2026-08-11',heure:'15:35',motif:'stop'}},
    {id:'f7',sym:'MES',sens:'long',qty:2,comptes:['TOP-1-C'],entree:7480,date:'2026-08-12',heure:'15:50',stop:7420,stop0:7420,cibles:[7600],these:'Retour sur la moyenne 20 jours.',invalid:'',stops:[],ferme:{prix:7598,date:'2026-08-21',heure:'21:00',motif:'cible'}},
    {id:'f8',sym:'MGC',sens:'short',qty:1,comptes:['TPT-1-F'],entree:3995,date:'2026-08-18',heure:'10:15',stop:4040,stop0:4040,cibles:[3900],these:'',invalid:'',stops:[],ferme:{prix:4040,date:'2026-08-19',heure:'14:20',motif:'stop'}},
    {id:'f9',sym:'MNQ',sens:'long',qty:2,comptes:['APX-1-C','APX-2-C'],entree:28100,date:'2026-08-24',heure:'15:40',stop:28100,stop0:27800,cibles:[28900],these:'Rachat du gap de lundi.',invalid:'une clôture sous 27 800',stops:[{t:'2026-08-26 18:00',v:28100}],ferme:{prix:28100,date:'2026-08-27',heure:'16:10',motif:'stop'}},
    {id:'f10',sym:'NVDA',y:'NVDA',nom:'Nvidia',pv:1,sens:'long',qty:40,comptes:[],entree:182,date:'2026-08-25',heure:'15:35',stop:175,stop0:175,cibles:[200],these:'Avant les résultats.',invalid:'sous 175',stops:[],ferme:{prix:196,date:'2026-09-04',heure:'21:55',motif:'main'}},
    {id:'f11',sym:'MES',sens:'short',qty:1,comptes:['TOP-1-C'],entree:7700,date:'2026-09-02',heure:'16:20',stop:7760,stop0:7760,cibles:[7580],these:'Divergence sur le daily.',invalid:'une clôture au-dessus de 7 760',stops:[],ferme:{prix:7690,date:'2026-09-08',heure:'17:30',motif:'invalid'}},
    {id:'f12',sym:'MGC',sens:'long',qty:2,comptes:['TPT-1-F'],entree:3940,date:'2026-09-14',heure:'09:40',stop:3900,stop0:3900,cibles:[4020],these:'Support de la semaine.',invalid:'sous 3 900',stops:[],ferme:{prix:4021,date:'2026-09-23',heure:'18:10',motif:'cible'}},
    {id:'f13',sym:'MNQ',sens:'long',qty:1,comptes:['TRD-1-F'],entree:29050,date:'2026-09-21',heure:'15:45',stop:28750,stop0:28750,cibles:[29800],these:'',invalid:'',stops:[],ferme:{prix:28750,date:'2026-09-22',heure:'15:40',motif:'stop'}},
    {id:'f14',sym:'MNQ',sens:'short',qty:1,comptes:['TRD-1-F'],entree:30900,date:'2026-10-01',heure:'16:10',stop:31250,stop0:31250,cibles:[30420],these:'Excès au-dessus de la bande.',invalid:'une clôture au-dessus de 31 250',stops:[],ferme:{prix:30420,date:'2026-10-07',heure:'20:50',motif:'cible'}},
    {id:'f15',sym:'MES',sens:'long',qty:1,comptes:['TOP-1-C'],entree:7800,date:'2026-10-08',heure:'15:55',stop:7740,stop0:7740,cibles:[7900],these:'Rebond sur la moyenne 50.',invalid:'',stops:[],ferme:{prix:7745,date:'2026-10-09',heure:'21:30',motif:'main'}},
    {id:'f16',sym:'MNQ',sens:'long',qty:1,comptes:['TRD-1-F'],entree:29300,date:'2026-10-12',heure:'15:40',stop:29000,stop0:29000,cibles:[29640],these:'Rachat sur la moyenne 50 jours.',invalid:'une clôture sous 29 000',stops:[],ferme:{prix:29640,date:'2026-10-14',heure:'21:00',motif:'cible'}});
  const E=d.accounting.expenses, Y=d.accounting.payouts;
  const e=(id,x,f,a,p,o)=>Object.assign({id:id,date:x,propfirm:f,account:a,price:p,validated:false,paidOut:false,comment:''},o||{});
  E.push(e('x1','2026-07-20','Tradeify','Tradeify 50K',159),e('x2','2026-08-01','Apex','Apex 50K #1',167),e('x3','2026-08-01','Apex','Apex 50K #2',167),
    e('x4','2026-08-20','Take Profit Trader','TPT 50K',150),e('x5','2026-09-01','Topstep','Topstep 100K',165),e('x6','2026-09-10','MyFundedFutures','MFF 50K',127),
    e('x7','2026-10-01','Lucid','Lucid 50K',130),e('x8','2026-10-02','','',39,{comment:'Données de marché'}),e('x9','2026-10-05','','',25,{comment:'Abonnement graphiques',mode:'swing'}));
  Y.push({id:'y1',date:'2026-09-25',propfirm:'MyFundedFutures',account:'MFF 50K',amount:500,brut:556,comment:''},
    {id:'y2',date:'2026-10-08',propfirm:'Take Profit Trader',account:'TPT 50K',amount:900,brut:1000,comment:''},
    {id:'y3',date:'2026-10-15',propfirm:'Tradeify',account:'Tradeify 50K',amount:720,brut:800,comment:''});
  if(typeof assurerNoms==='function')assurerNoms(d);
  if(typeof swcSync==='function')swcSync(d);
  window._st2T=null;
})()`;
