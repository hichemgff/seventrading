// Les comptes démo du trader de démonstration (18 octobre 2026), pour les tests de la section Démo et des pages qui la lisent
// (outils/demo/). À évaluer APRÈS SW_DONNEES de swdemo.mjs et SW_PLUS de swdemo2.mjs (même heure : le vendredi 16 octobre
// 2026, 15:20 à Paris) :
//   await p.evaluate(SW_DONNEES); await p.evaluate(SW_PLUS); await p.evaluate(DM_PLUS);
// Il ajoute à Thomas cinq comptes démo (acc.demo) :
// - APX-9-C « Apex 50K · démo » : aux règles d'Apex (EOD, 50K, comparateur), en cours, cinq séances et leur carnet de
//   trades MNQ, mode « Les deux » ; lié à APX-7-C dans le groupe « Copy démo » ;
// - APX-7-C « Apex 50K #2 · démo » : son jumeau du groupe linké, mêmes séances ;
// - TOP-9-C « Topstep 50K · démo » : validé en démo le 9 octobre 2026 ;
// - APX-8-C « Apex 25K · démo » : cramé le 2 octobre 2026 (« revenge trading ») ;
// - SIM-1-C « Simulateur Tradovate » : libre (sans prop firm ni objectif), 100K, trois séances.
// Et trois positions swing sur les comptes démo : d1 (clôturée le 7 octobre, cible), d2 (ouverte), d3 (clôturée le 13 octobre
// sur un compte réel et un compte démo : sa part démo ne compte qu'en vue « Démo »).
// DM_SEUL : un membre qui n'a que des comptes démo (Léa, débutante) — les analyses s'ouvrent sur « Démo ».
export const DM_PLUS=`(()=>{
  const d=getUserData(), A=d.accounts;
  const j=(x,pl,o)=>Object.assign({date:x,pl:pl,notes:'',status:pl>0?'positive':pl<0?'negative':'',sessions:[],score:3},o||{});
  const acc=(firm,size,dd,days,o)=>Object.assign({propFirm:firm,size:size,phase:'challenge',state:'active',demo:true,createdAt:'2026-09-28',drawdown:dd,ddType:'eod',dailyLoss:1000,clipSize:3,
    challenge:{target:3000,days:days},funded:{target:250,days:[]}},o||{});
  // Le carnet : des trades MNQ (heures du relevé, Paris), deux ou trois par séance.
  const sec=h=>{const q=h.split(':');return (+q[0])*3600+(+q[1])*60+(+q[2])};
  const tr=(date,i,t0,t1,sens,ent,sor,qty)=>{const pv=2, brut=Math.round((sens==='L'?sor-ent:ent-sor)*pv*qty*100)/100;
    return {id:'dm'+date.replace(/-/g,'')+'-'+i,sym:'MNQZ6',qty:qty,sens:sens,ent:ent,sor:sor,brut:brut,date:date,t0:t0,t1:t1,sec:sec(t1)-sec(t0),o:'x'}};
  const jours=[['2026-09-29',380],['2026-10-01',-210],['2026-10-05',520],['2026-10-08',140],['2026-10-12',-90]];
  const carnet=[];jours.forEach(([x,pl],k)=>{const base=24600+k*40;
    carnet.push(tr(x,1,'15:32:10','15:41:05','L',base,base+pl/8,2),tr(x,2,'16:05:00','16:12:40','L',base+20,base+20+pl/16,2),tr(x,3,'16:30:00','16:35:30','S',base+30,base+30-pl/16,2))});
  const pd=d0=>({target:3000,days:d0,tv:{trades:carnet.map(t=>Object.assign({},t)),frais:1.3}});
  A['APX-9-C']=acc('Apex',50000,2500,[],{displayName:'Apex 50K · démo',mode:'deux',cpf:{f:'apex',p:'eod',t:50000,type:'eval',formule:'EOD'}});
  A['APX-9-C'].challenge=pd(jours.map(([x,pl])=>j(x,pl)));
  A['APX-7-C']=acc('Apex',50000,2500,[],{displayName:'Apex 50K #2 · démo',cpf:{f:'apex',p:'eod',t:50000,type:'eval',formule:'EOD'}});
  A['APX-7-C'].challenge=pd(jours.map(([x,pl])=>j(x,pl)));
  A['TOP-9-C']=acc('Topstep',50000,2000,[j('2026-09-30',900),j('2026-10-02',1100),j('2026-10-06',650),j('2026-10-08',420)],{displayName:'Topstep 50K · démo',state:'passed',passedAt:'2026-10-09',cpf:{f:'topstep',p:'topstep',t:50000,type:'eval',formule:'Topstep'}});
  A['APX-8-C']=acc('Apex',25000,1500,[j('2026-09-25',-600),j('2026-09-29',-450),j('2026-10-01',-520)],{displayName:'Apex 25K · démo',state:'blown',blownAt:'2026-10-02',blownReason:'revenge trading',createdAt:'2026-09-24'});
  A['SIM-1-C']=acc('—',100000,0,[j('2026-10-07',1250),j('2026-10-09',-430),j('2026-10-13',810)],{displayName:'Simulateur Tradovate',drawdown:0,dailyLoss:0,createdAt:'2026-10-06'});
  A['SIM-1-C'].challenge.target=0;
  (d.liens=d.liens||[]).push({id:'gd',nom:'Copy démo',comptes:['APX-9-C','APX-7-C']});
  const P=d.swing.positions;
  P.push(
    {id:'d1',sym:'MNQ',sens:'long',qty:1,comptes:['APX-9-C'],entree:24500,date:'2026-10-02',heure:'15:45',stop:24250,stop0:24250,cibles:[24900],these:'Entraînement : rachat du creux.',invalid:'sous 24 250',stops:[],ferme:{prix:24900,date:'2026-10-07',heure:'20:30',motif:'cible'}},
    {id:'d2',sym:'MNQ',sens:'short',qty:1,comptes:['APX-9-C'],entree:25200,date:'2026-10-15',heure:'16:00',stop:25450,stop0:25450,cibles:[24800],these:'Entraînement : rejet du haut.',invalid:'au-dessus de 25 450',stops:[]},
    {id:'d3',sym:'MNQ',sens:'long',qty:1,comptes:['APX-1-C','APX-9-C'],entree:24700,date:'2026-10-09',heure:'15:50',stop:24500,stop0:24500,cibles:[25000],these:'Position copiée.',invalid:'',stops:[],ferme:{prix:24950,date:'2026-10-13',heure:'21:00',motif:'main'}});
  if(typeof assurerNoms==='function')assurerNoms(d);
  if(typeof swcSync==='function')swcSync(d);
  window._st2T=null;
})()`;
export const DM_SEUL=`(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=(x,pl)=>({date:x,pl:pl,notes:'',status:pl>0?'positive':pl<0?'negative':'',sessions:[],score:3});
  const accounts={
    'APX-1-C':{propFirm:'Apex',size:50000,phase:'challenge',state:'active',demo:true,createdAt:'2026-10-01',drawdown:2500,ddType:'eod',dailyLoss:1000,clipSize:2,
      displayName:'Apex 50K · démo',cpf:{f:'apex',p:'eod',t:50000,type:'eval',formule:'EOD'},
      challenge:{target:3000,days:[j('2026-10-05',310),j('2026-10-07',-180),j('2026-10-12',460)]},funded:{target:250,days:[]}},
    'SIM-1-C':{propFirm:'—',size:50000,phase:'challenge',state:'active',demo:true,createdAt:'2026-10-02',drawdown:0,displayName:'Simulateur',
      challenge:{target:0,days:[j('2026-10-06',220),j('2026-10-13',-90)]},funded:{target:250,days:[]}}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,profil:{prenom:'Léa'},social:{pseudo:'LeaDebut'},
    setup:{instruments:['NQ'],styles:['Scalping'],experience:'debut'},rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:accounts,
    risk:{regles:[],comptes:{},days:{}}}));
  document.getElementById('login-overlay').style.display='none';
  document.getElementById('boot-overlay').style.display='none';
})()`;
