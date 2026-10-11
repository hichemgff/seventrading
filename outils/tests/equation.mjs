// L'équation du risque, v2 « le fond » : le moteur (eqCalc*, appelés directement sur des jeux
// synthétiques), puis l'écran — ouverture (bouton, palette), les douze paramètres remplis seuls avec
// leur pourquoi, les non négociables (dynamique, matelas) hors du score, le score sur 20 et le feu,
// les tuiles par compte (amplitude, heure, clip size, branche) et leur saisie jamais écrasée,
// « Ta stratégie », l'avis en blocs, le report par compte, la Discipline cochée, les fiches d'avant
// (sur 24) relues, l'historique, le pas à pas, le jeu réaliste (outils/tests/eqmarche.json, relevé
// le samedi 10 octobre 2026 par api/equation.js), le repli sans API, rien ne déborde, aucune fenêtre
// native, aucune erreur.
//   node equation.mjs [1440 900]      (et 1280 800, 390 844, 360 740)
// Les fonctions Vercel (api/equation, api/agenda, api/fil, api/marche) sont simulées ; l'heure est
// figée au mercredi 14 octobre 2026, 08:40 à Paris (un CPI à 14:30).
import {ouvrir,S,empireGros} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8493,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=async(n,o)=>p.screenshot(Object.assign({path:S+'shots/eq2_'+n+'_'+W+'.png'},o||{}));
const AUJ='2026-10-14';
const T0=Date.parse('2026-10-14T06:40:00Z');       // 08:40 à Paris, 02:40 à New York

/* ── Le jeu synthétique maîtrisé ──
   Octobre 2026 : New York à UTC−4. Séances (journée de marché d : de 18 h la veille à 17 h) :
   7, 8, 9 octobre en rotation régulière de ±80 pts (jambes de 80 pts toutes les 30 min) autour de
   31 000 ; 12 et 13 octobre directionnelles (+400 pts chacune, sans retour) ; la nuit du 14 autour du
   plus haut de la veille. Séances quotidiennes : vrais ranges connus (400 avant, puis 350, 350, 350,
   420, 420 : ATR pondéré 390, ATR 20 jours 394,5). VXN 22 pour une moyenne de 20 sur 20 séances. */
const EDT=4*3600,J0=iso=>Math.floor(Date.parse(iso+'T00:00:00Z')/1000);
const sNy=(iso,min)=>J0(iso)+min*60+EDT;
const veille=iso=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)};
const q=v=>Math.round(v*4)/4;
function seance(d,nuit,rth,apres){
  const B=[];let c=nuit(0);
  for(let t=sNy(veille(d),1080);t<sNy(d,1020);t+=300){
    const m=(t-sNy(d,0))/60;
    if(t>T0/1000)break;
    const c1=m>=570&&m<960?rth((m-570)/5):m<570?nuit((t-sNy(veille(d),1080))/300):apres;
    const o=c;c=c1;B.push([t,q(o),q(Math.max(o,c)+.25),q(Math.min(o,c)-.25),q(c)]);
  }
  return B;
}
const tri=(base)=>i=>{const ph=(i+1)%12;return base-40+(ph<=6?ph:12-ph)*80/6};
const rot=d=>seance(d,j=>31000-40+(j%2?1:-1)*.5,tri(31000),31040);
// Directionnelle : de a à b en 71 barres, puis vers « fin » jusqu'à la clôture (16 h).
const dir=(d,a,b,fin)=>seance(d,j=>a+(j%2?.5:-.5),i=>i<=70?a+(b-a)*(i+1)/71:b+(fin-b)*(i-70)/7,fin);
const nuit14=seance(AUJ,j=>{const x=j%40;return x<20?31780+x:31820-x},()=>31790,31790);
const m5=[].concat(rot('2026-10-07'),rot('2026-10-08'),rot('2026-10-09'),dir('2026-10-12',31023.5,31423.5,31423.5),dir('2026-10-13',31423.5,31823.5,31790),nuit14);
const jours=[];for(let d=new Date('2026-09-14T12:00:00Z');d<=new Date('2026-10-14T12:00:00Z');d.setUTCDate(d.getUTCDate()+1)){const w=d.getUTCDay();if(w&&w<6)jours.push(d.toISOString().slice(0,10))}
const d1=jours.map(d=>d==='2026-10-07'||d==='2026-10-08'||d==='2026-10-09'?[d,31000,31175,30825,31000]:d==='2026-10-12'?[d,31000,31420,31000,31400]
  :d==='2026-10-13'?[d,31400,31800,31380,31800]:d===AUJ?[d,31800,31810,31780,31795]:[d,31000,31200,30800,31000]);
const avant=jours.filter(d=>d<AUJ);
const vxn=avant.map((d,i)=>[d,i>=avant.length-20?20:30]);
const syn={t:T0,nq:{sym:'NQ=F',prix:31818,maj:Math.floor(T0/1000)-300,pc:31790,d1,m5},
  vol:{VXN:{p:22,pc:20,d1:vxn},VIX:{p:15,pc:14.5,d1:avant.map(d=>[d,14])}},
  macro:{CL:{p:80,pc:79.6,pct:.5,d1:avant.slice(-10).map((d,i)=>[d,78+i*.2])},SOX:{p:6000,pc:5929,pct:1.2},TNX:{p:4.1,pc:4.08,pct:.49},IRX:{p:3.9,pc:3.9},DXY:{p:99,pc:98.9,pct:.1},
    asie:{N225:{p:40000,pc:39683,pct:.8,d:AUJ},HSI:{p:25000,pc:24876,pct:.5,d:AUJ},KS11:{p:3000,pc:2991,pct:.3,d:AUJ},TWII:{p:23000,pc:22863,pct:.6,d:AUJ},
      MSCI:{nom:'MSCI AC Far East',p:250,pc:249,pct:.4,maj:Math.floor(T0/1000)-36000}},
    lourds:{NVDA:{p:200,pc:199,pct:.5},AAPL:{p:250,pc:248,pct:.8},MSFT:{p:500,pc:498,pct:.4},AMZN:{p:220,pc:221,pct:-.45},META:{p:700,pc:696,pct:.57},GOOGL:{p:300,pc:298,pct:.67},AVGO:{p:350,pc:347,pct:.86},TSLA:{p:400,pc:398,pct:.5}},
    fed:{bas:3.75,haut:4,date:'2026-10-10'},zq:[{mois:'2026-10',taux:3.88},{mois:'2026-11',taux:3.9},{mois:'2026-12',taux:3.86},{mois:'2027-01',taux:3.8},{mois:'2027-02',taux:3.75},{mois:'2027-03',taux:3.7}]},manque:[]};
const reel=JSON.parse(fs.readFileSync(S+'eqmarche.json','utf8'));
const evt=(titre,iso,impact,prevu='',prec='')=>({id:'t'+iso+titre,titre,pays:'USD',ts:Date.parse(iso),impact,prevu,prec});
const agenda={t:T0,evts:[
  evt('ISM Services PMI','2026-10-12T14:00:00Z','Medium','55.1','55.4'),
  evt('CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.4%'),
  evt('Core CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.3%'),
  evt('Crude Oil Inventories','2026-10-14T14:30:00Z','Medium','-1.2M','2.1M'),
  evt('FOMC Member Waller Speaks','2026-10-14T17:00:00Z','Medium'),
  evt('PPI m/m','2026-10-15T12:30:00Z','High','0.2%','0.1%'),
  {id:'eur',titre:'ECB President Speaks',pays:'EUR',ts:Date.parse('2026-10-14T09:00:00Z'),impact:'High',prevu:'',prec:''}
]};
const fil={t:T0,titres:[
  {id:'f1',t:'Fed\'s Waller: further rate cuts depend on inflation data',d:T0-2*3600e3,l:''},
  {id:'f2',t:'Nvidia gains in premarket as chip demand stays strong',d:T0-3*3600e3,l:''},
  {id:'f3',t:'Oil steady as OPEC weighs output cuts',d:T0-4*3600e3,l:''},
  {id:'f4',t:'US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)',d:Date.parse('2026-10-14T12:30:20Z'),l:''}]};
let mode='syn',horloge=T0;
await p.route(/\/api\/(equation|agenda|marche|fil)/,r=>{
  const u=new URL(r.request().url());
  if(mode==='off')return r.fulfill({status:502,contentType:'application/json',body:'{"erreur":"indisponible"}'});
  const b=/equation/.test(u.pathname)?(mode==='reel'?reel:syn):/agenda/.test(u.pathname)?agenda:/fil/.test(u.pathname)?{t:horloge,titres:fil.titres.filter(x=>x.d<=horloge)}:{};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(b)});
});

// ── Les données : trois comptes reliés au comparateur, des séances, des carnets, la Discipline, des équations passées ──
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=(date,pl)=>({pl,date,notes:'',validated:true,status:'',sessions:[],score:3});
  // Des trades : entrées de 15:31 à 16:40 (heure de Paris), surtout à 2 contrats, gagnants dans l'ensemble.
  const tr=Array.from({length:24},(_,i)=>{const m=931+Math.round(i*69/23);return {id:'t'+i,sym:'MNQZ6',qty:i%6===0?3:2,sens:'L',ent:21000,sor:21004,brut:i%4===0?-12:16,
    date:['2026-09-16','2026-09-23','2026-09-30','2026-10-07'][i%4],t0:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+':10',t1:'16:59:00',sec:60}});
  const accounts={
    'MT-ALPHA':{propFirm:'Alpha Futures',displayName:'Alpha Zero 50K',size:50000,phase:'funded',state:'active',cpf:{f:'alpha',p:'zero',t:50000,type:'fin'},
      challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-07',420),j('2026-10-08',-180),j('2026-10-12',310)]},createdAt:'2026-09-20T09:00:00Z'},
    'MT-APEX':{propFirm:'Apex Trader Funding',displayName:'Apex EOD 50K',size:50000,phase:'challenge',state:'active',cpf:{f:'apex',p:'eod',t:50000,type:'eval'},
      challenge:{target:3000,days:[j('2026-09-16',380),j('2026-09-23',-120),j('2026-09-30',260),j('2026-10-07',150),j('2026-10-05',-300),j('2026-10-06',90)],tv:{trades:tr}},funded:{target:250,days:[]},createdAt:'2026-09-01T09:00:00Z'},
    'MT-TPT':{propFirm:'Take Profit Trader',displayName:'TPT Pro 50K',size:50000,phase:'funded',live:true,state:'active',cpf:{f:'tpt',p:'pro',t:50000,type:'fin'},
      challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-13',-90)]},createdAt:'2026-09-01T09:00:00Z'},
    'MT-OLD':{propFirm:'Apex Trader Funding',displayName:'Apex cramé',size:50000,phase:'challenge',state:'blown',blownAt:'2026-09-30',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}
  };
  // Des challenges en plus : au-delà de huit comptes actifs, le report se replie.
  for(let i=1;i<=7;i++)accounts['TD-'+i]={propFirm:'Tradeday',displayName:'Tradeday 50K #'+i,size:50000,phase:'challenge',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[]}};
  const tous=(lv)=>Object.fromEntries(RISK_PARAMS.map((p,i)=>[p.id,{niv:lv[i]}]));
  const rituals={
    '2026-10-07':{eq:{amplitude:'Franche'},accs:['MT-APEX','MT-ALPHA'],n:tous([2,2,2,2,2,2,2,1,1,2,2,1]),posee:1},
    '2026-10-08':{eq:{amplitude:'Limite'},accs:['MT-ALPHA'],n:tous([1,1,1,1,1,2,1,1,1,1,1,0]),posee:1},
    '2026-10-09':{eq:{amplitude:'Insuffisante'},accs:['MT-APEX'],n:tous([0,0,1,0,0,1,0,1,1,0,1,0]),posee:1},
    // Une équation d'autrefois : des textes seulement (sur 24).
    '2026-10-12':{eq:{amplitude:'Franche · 140 pts',dynamique:'Explosive',matelas:'Épais',retracement:'Net',jour:'Favorable',heure:'Prime time',volatilite:'Idéale',
      carnet:'Pour moi',clipsize:'Standard · 2 contrats',position:'Extrême de zone',branche:'T1',macro:'Dégagé',avis:'Bonne journée en vue.'},accs:['MT-APEX','MT-ALPHA']},
    '2026-10-13':{eq:{amplitude:'De la place au-dessus, je surveille',dynamique:'Molle'},accs:['MT-APEX','MT-ALPHA','MT-TPT']}
  };
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts,rituals,
    liens:[{id:'g1',nom:'Duo Apex Alpha',comptes:['MT-APEX','MT-ALPHA']}]}));
  const R=riskData();
  R.regles=[{id:'r1',label:'Équation du risque remplie',desc:'Les douze paramètres posés avant d’entrer en séance.',accounts:[],jours:[]},
    {id:'r2',label:'Pas de revenge trading',desc:'',accounts:[],jours:[]}];
  R.comptes['MT-APEX']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  try{localStorage.removeItem('jd-mt')}catch(_){}
});
await p.clock.install({time:T0});
await p.evaluate(()=>switchView('dashboard'));await p.waitForTimeout(700);

// ══════════ 1. Le moteur, appelé directement ══════════
const M=await p.evaluate(({syn,AUJ,T0})=>{
  const out={},S=eqStratDefaut(),now=T0;
  const SE=eqCalcSeances(syn.nq.m5),L5=eqSeancesAvant(SE,AUJ,now,5);
  out.L5=L5.join(',');out.rth=L5.map(d=>SE[d].rth.length).join(',');
  const atr=eqCalcAtr(syn.nq.d1,AUJ,now,2);out.atr={pond:atr.pond,a20:atr.a20,rA:atr.rA,t5:atr.t5.map(x=>x.v).join(','),w:atr.t5.map(x=>x.w).join(',')};
  out.atrP3=eqCalcAtr(syn.nq.d1,AUJ,now,3).pond;
  const vx=eqCalcVxn(syn.vol,AUJ,now);out.vx={cle:vx.cle,v:vx.v,moy:vx.moy,rV:vx.rV};
  out.seuils=['challenge','funded','live'].map(t=>eqCalcSeuil({atr:atr.pond,rV:vx.rV,type:t,S}).v);
  out.seuilBas=eqCalcSeuil({atr:200,rV:1,type:'challenge',S}).v;
  out.seuil80=eqCalcSeuil({atr:atr.pond,rV:vx.rV,type:'challenge',S:{ampMin:80}}).v;
  // Les mouvements d'au moins le seuil : une séance en rotation, une directionnelle.
  out.zzRot=eqCalcZigzag(SE['2026-10-07'].rth,65).length;out.zzRot90=eqCalcZigzag(SE['2026-10-07'].rth,90).length;
  out.zzDir=eqCalcZigzag(SE['2026-10-12'].rth,65).length;
  const am=eqCalcAmplitude({SE,L5,atr,rV:vx.rV,ech:1,S,comptes:[{nom:'A',type:'challenge',fen:[{de:930,a:1080}]},{nom:'B',type:'funded',fen:null},{nom:'C',type:'live',fen:null}]});
  out.am=am.comptes.map(r=>r.nom+':'+r.seuil+':'+r.mv.join('/')+':'+r.moy.toFixed(2)+':'+r.niv).join(' ');out.amNiv=am.niv;
  // Le retour : rotation seule, directionnel seul, la semaine mélangée.
  const rotS=eqCalcRetours(SE['2026-10-07'].rth,65,5),dirS=eqCalcRetours(SE['2026-10-12'].rth,65,5);
  out.retRot=rotS.up.slice(0,3).map(x=>x.pct.toFixed(3)).join(',');out.retRotN=rotS.up.length+rotS.dn.length;
  out.retDir=dirS.up.map(x=>x.pct.toFixed(4)).join(',')+'|'+dirS.dn.length;
  out.effRot=eqCalcEfficacite(SE['2026-10-07'].rth);out.effDir=eqCalcEfficacite(SE['2026-10-12'].rth);
  const r3=['2026-10-07','2026-10-08','2026-10-09'],re3=eqCalcRetracement({SE,L5:r3,seuil:65,fen:null,S});
  out.re3={niv:re3.niv,med:re3.med,eff:re3.eff,haut:re3.haut.pct,bas:re3.bas.pct,lect:re3.lecture};
  const reD=eqCalcRetracement({SE,L5:['2026-10-12','2026-10-13'],seuil:65,fen:null,S});
  out.reD={niv:reD.niv,med:reD.med,eff:reD.eff,court:reD.court,lect:reD.lecture};
  const re5=eqCalcRetracement({SE,L5,seuil:65,fen:null,S});out.re5={niv:re5.niv,med:re5.med,eff:re5.eff};
  // La tendance des deux derniers jours : haussière ici ; baissière et neutre sur des jeux fabriqués.
  const te=eqCalcTendance({SE,d1:syn.nq.d1,L2:['2026-10-12','2026-10-13'],atr:atr.pond,sens:'deux',S});
  out.te={t:te.tendance,niv:te.niv,st:te.structure,var:te.var,conseil:te.conseil};
  out.teV=eqCalcTendance({SE,d1:syn.nq.d1,L2:['2026-10-12','2026-10-13'],atr:atr.pond,sens:'vente',S}).niv;
  out.teA=eqCalcTendance({SE,d1:syn.nq.d1,L2:['2026-10-12','2026-10-13'],atr:atr.pond,sens:'achat',S}).niv;
  const inv=JSON.parse(JSON.stringify(SE));['2026-10-12','2026-10-13'].forEach(d=>{inv[d].j24=inv[d].j24.map(b=>[b[0],62800-b[1],62800-b[3],62800-b[2],62800-b[4]])});
  out.teBaisse=eqCalcTendance({SE:inv,d1:[],L2:['2026-10-12','2026-10-13'],atr:atr.pond,sens:'achat',S});out.teBaisse={t:out.teBaisse.tendance,niv:out.teBaisse.niv};
  const neu=eqCalcTendance({SE,d1:[],L2:['2026-10-08','2026-10-09'],atr:atr.pond,sens:'deux',S});out.teNeutre={t:neu.tendance,niv:neu.niv};
  // La volatilité : endormie, idéale, extrême (VXN ou ATR de la semaine) ; le clip perd un tiers en extrême.
  const v=(vv,rA)=>eqCalcVolatilite({vx:{cle:'VXN',v:vv,moy:20},atr:{rA,pond:390,deux:400,a20:390},S}).regime;
  out.vol=[v(14,.8),v(22,.99),v(31,1),v(22,1.7),v(14,1.2)].join(',');
  out.volVix=eqCalcVolatilite({vx:{cle:'VIX',v:27},atr:null,S}).regime;
  out.clipExt=[3,6].map(b=>eqCalcClip({type:'challenge',base:b,ddPct:1,objPct:.1,preFeu:'vert',regime:'extreme',S}).conseil).join(',');
  out.clipIdeal=eqCalcClip({type:'challenge',base:3,ddPct:1,objPct:.1,preFeu:'vert',regime:'ideale',S}).conseil;
  // Le clip et la branche : drawdown faible, type de compte, choix au-delà du conseil, jour de stop.
  const cl=(o)=>eqCalcClip(Object.assign({base:5,ddPct:.9,objPct:.2,preFeu:'vert',regime:'ideale',S},o));
  out.clip={chal:cl({type:'challenge'}).conseil,fin:cl({type:'funded'}).conseil,live:cl({type:'live'}).conseil,dd:cl({type:'challenge',ddPct:.3}).conseil,
    obj:cl({type:'challenge',objPct:.85}).conseil,prud:cl({type:'challenge',preFeu:'prudence'}).conseil,stop:cl({type:'challenge',preFeu:'stop'}).conseil,
    trop:cl({type:'challenge',saisie:8}).niv,std:cl({type:'challenge',saisie:6}).niv,prudent:cl({type:'challenge',saisie:4}).niv};
  const br=(o)=>eqCalcBranche(Object.assign({ddPct:.9,objPct:.2,palier:false,preFeu:'vert',regime:'ideale',S},o));
  out.br={chal:br({type:'challenge'}).conseil,fin:br({type:'funded'}).conseil,live:br({type:'live'}).conseil,live70:br({type:'live',ddPct:.7}).conseil,
    dd:br({type:'challenge',ddPct:.3}).conseil,dd60:br({type:'challenge',ddPct:.6}).conseil,obj:br({type:'challenge',objPct:.85}).conseil,
    prud:br({type:'challenge',preFeu:'prudence'}).conseil,stop:br({type:'challenge',preFeu:'stop'}).conseil,
    auDela:br({type:'funded',choix:0}).niv,dedans:br({type:'funded',choix:2}).niv,sans:br({type:'challenge',ddPct:.3}).niv};
  // Le jour : cramages concentrés le vendredi, séances compliquées, annonce à fort impact.
  const J={};['2026-09-04','2026-09-11','2026-09-18','2026-09-25','2026-10-02'].forEach((d,i)=>J[d]=i===4?-200:300);
  ['2026-09-14','2026-09-21'].forEach(d=>J[d]=100);
  const jo=(o)=>eqCalcJour(Object.assign({J,cram:[],comp:{},k:'2026-10-09',annonces:[],S},o));
  const j1=jo({}),j2=jo({cram:['2026-09-11','2026-09-25','2026-10-02','2026-09-08','2026-09-15']}),j3=jo({annonces:[{titre:'NFP',ts:0,fort:true,hm:'14:30'}]});
  const j4=jo({comp:{'2026-09-04':1,'2026-09-18':1,'2026-10-02':1}}),j5=jo({k:'2026-10-12'}),j6=jo({k:'2026-10-10'});
  out.jour={base:j1.niv,cram:j2.niv,cramAl:j2.alertes.map(a=>a.t).join('|'),annonce:j3.niv,annAl:j3.alertes.map(a=>a.t).join('|'),comp:j4.niv,compAl:j4.alertes.map(a=>a.t).join('|'),lundi:j5.niv,peu:j5.peu,weekend:j6.niv};
  // L'heure : la fenêtre face aux statistiques par tranche d'une heure ; sans trades, l'ouverture US.
  const T=[];for(let i=0;i<30;i++)T.push({m:935+i%50,net:30});for(let i=0;i<10;i++)T.push({m:1085+i,net:-40});
  const he=(o)=>eqCalcHeure(Object.assign({trades:T,defaut:[{de:930,a:1320}],prime:[930,1050],annonces:[],S},o));
  out.heure={prime:he({fen:[{de:930,a:1000}]}).niv,hors:he({fen:[{de:1060,a:1100}]}).niv,acc:he({fen:null}).niv,peu:he({trades:T.slice(0,5),fen:[{de:930,a:1000}]}).niv,
    peuDef:he({trades:[],fen:null}).niv,dans:he({fen:[{de:840,a:900}],annonces:[{titre:'CPI m/m',m:870,fort:true,hm:'14:30'}],news:{min:2}}).dans.length,
    best:he({fen:null}).best.map(x=>x.b).join(',')};
  // La position : près du plus haut de la veille, au milieu du range, ailleurs.
  const po=eqCalcPosition({SE,L5,now,prix:31818,atr:atr.pond,S});
  out.pos={niv:po.niv,proche:po.proche&&po.proche.k,phrase:po.phrase,pct:po.pct};
  out.posMil=eqCalcPosition({SE,L5,now,prix:31600,atr:atr.pond,S}).niv;
  out.posZone=eqCalcPosition({SE,L5,now,prix:31700,atr:atr.pond,S}).niv;
  // La macro : annonce à fort impact, semis et Asie en baisse, sources absentes.
  const an=[{titre:'CPI m/m',ts:Date.parse('2026-10-14T12:30:00Z'),fort:true,hm:'14:30'}];
  out.mxNews=eqCalcMacro({mac:syn.macro,nq:{prix:31818,pc:31790},annonces:an,fil:null,k:AUJ,now,auj:true,S}).niv;
  out.mxTombee=eqCalcMacro({mac:syn.macro,annonces:an,k:AUJ,now:Date.parse('2026-10-14T13:45:00Z'),auj:true,S}).niv;
  const bas=JSON.parse(JSON.stringify(syn.macro));bas.SOX.pct=-2.5;['N225','HSI','KS11','TWII'].forEach(k=>bas.asie[k].pct=-2);
  const mb=eqCalcMacro({mac:bas,annonces:[],k:AUJ,now,auj:true,S});out.mxAgite={niv:mb.niv,resume:mb.resume,pes:mb.pes.map(c=>c.id).join(',')};
  const md=eqCalcMacro({mac:syn.macro,nq:{prix:31818,pc:31790},annonces:[],fil:null,k:AUJ,now,auj:true,S});out.mxDegage={niv:md.niv,resume:md.resume};
  const mv=eqCalcMacro({mac:{},annonces:null,fil:null,k:AUJ,now,auj:true,S});out.mxVide={niv:mv.niv,indispo:mv.C.filter(c=>c.indispo).length,n:mv.C.length};
  const tx=md.C.find(c=>c.id==='taux');out.mxTaux=tx.txt;
  const nv=(a)=>Object.fromEntries(['amplitude','retracement','jour','heure','volatilite','carnet','clipsize','position','branche','macro'].map((id,i)=>[id,a[i]]));
  out.feuJour=[eqCalcFeuJour(nv([1,0,1,1,0,2,2,2,2,0])),eqCalcFeuJour(nv([2,1,2,1,1,2,2,1,2,1])),eqCalcFeuJour(nv([2,2,2,2,2,2,2,2,2,2])),eqCalcFeuJour(nv([2,2,null,2,2,2,2,2,2,2]))].join(',');
  out.feu=[eqCalcFeu(15,2,20),eqCalcFeu(15,3,20),eqCalcFeu(12,1,20),eqCalcFeu(9,0,20),eqCalcFeu(14,5,20),eqCalcFeu(12,2,16)].join(',');
  return out;
},{syn,AUJ,T0});
ok(M.L5==='2026-10-07,2026-10-08,2026-10-09,2026-10-12,2026-10-13'&&M.rth==='78,78,78,78,78','les cinq dernières séances terminées avant le jour (celle du jour exclue) : '+M.L5);
ok(Math.abs(M.atr.pond-390)<1e-9&&M.atr.w==='1,1,1,2,2'&&M.atr.t5==='350,350,350,420,420','ATR pondéré (1, 1, 1, 2, 2) exact : '+M.atr.pond+' (moyenne simple : 378)');
ok(Math.abs(M.atr.a20-394.5)<1e-9&&Math.abs(M.atr.rA-390/394.5)<1e-9,'ATR 20 jours '+M.atr.a20+', rA '+M.atr.rA.toFixed(4));
ok(Math.abs(M.atrP3-(350*3+420*6)/9)<1e-9,'le poids des deux derniers jours est un réglage (3 : '+M.atrP3.toFixed(2)+')');
ok(M.vx.cle==='VXN'&&M.vx.v===22&&M.vx.moy===20&&Math.abs(M.vx.rV-1.1)<1e-9,'VXN 22, moyenne des 20 dernières séances 20 (pas des 22) : rV '+M.vx.rV);
ok(M.seuils.join(',')==='65,70,75','seuils : challenge 65 < financé 70 < live 75 ('+M.seuils.join(', ')+')');
ok(M.seuilBas===60,'un seuil ne descend jamais sous 60 (ATR 200 → '+M.seuilBas+')');
ok(M.seuil80===80,'« Ta stratégie » : minimum à 80 → seuil 80');
ok(M.zzRot===13&&M.zzRot90===0&&M.zzDir===1,'mouvements ≥ seuil : 13 jambes de 80 pts en rotation, 0 pour un seuil de 90, 1 sur la directionnelle');
ok(/^A:65:5\/5\/5\/1\/1:2\.71:1 B:70:13\/13\/13\/1\/1:6\.14:2 C:75:13\/13\/13\/1\/1:6\.14:2$/.test(M.am)&&M.amNiv===1,'amplitude par compte (fenêtre, seuil, moyenne pondérée) : '+M.am+' → tuile au plus faible');
ok(/^0\.8[34]\d,0\.83\d,0\.83\d$/.test(M.retRot)&&M.retRotN>=12,'retour après une montée en rotation : '+M.retRot+' (≈ 83 % : le retournement se compte au seuil)');
ok(/^0\.00\d+\|0$/.test(M.retDir),'séance directionnelle : un seul retour, ≈ 0 ('+M.retDir+')');
ok(M.effRot<.1&&M.effDir>.95,'efficacité : rotation '+M.effRot.toFixed(3)+', directionnelle '+M.effDir.toFixed(3));
ok(M.re3.niv===2&&M.re3.med>.8&&M.re3.lect==='rotation','trois séances en rotation : retracement net ('+M.re3.med.toFixed(2)+', efficacité '+M.re3.eff.toFixed(2)+')');
ok(M.reD.niv===0&&M.reD.med<.1&&M.reD.court&&M.reD.lect==='directionnel','deux séances directionnelles : aucun, échantillon court ('+M.reD.med.toFixed(4)+')');
ok(M.re5.niv===0&&M.re5.med>.8&&M.re5.eff>=.45,'la semaine mélangée : retour médian '+M.re5.med.toFixed(2)+' mais efficacité '+M.re5.eff.toFixed(2)+' ≥ 0,45 → aucun');
ok(M.te.t==='hausse'&&M.te.niv===2&&M.te.st==='montante'&&M.te.conseil==='achats'&&Math.abs(M.te.var-767)<1,'tendance 2 jours haussière, structure montante, « les deux » → pour moi, privilégie les achats');
ok(M.teV===0&&M.teA===2,'vendeur contre la hausse → contre moi ; acheteur → pour moi');
ok(M.teBaisse.t==='baisse'&&M.teBaisse.niv===0,'jeu descendant : baissière, contre un acheteur');
ok(M.teNeutre.t==='neutre'&&M.teNeutre.niv===1,'deux séances en rotation : neutre');
ok(M.vol==='endormi,ideale,extreme,extreme,ideale'&&M.volVix==='extreme','volatilité : endormie, idéale, extrême (VXN 31), extrême (ATR ×1,7), idéale (VXN bas mais semaine large) ; VIX 27 sans VXN : extrême');
ok(M.clipExt==='2,4'&&M.clipIdeal===3,'volatilité extrême : le clip perd un tiers (3 → 2, 6 → 4)');
ok(M.clip.chal===5&&M.clip.fin===4&&M.clip.live===3&&M.clip.dd===2&&M.clip.obj===2&&M.clip.prud===2&&M.clip.stop===0,'clip conseillé : challenge 5 > financé 4 > live 3 ; drawdown faible 2 ; objectif presque atteint 2 ; prudence 2 ; stop 0');
ok(M.clip.trop===0&&M.clip.std===1&&M.clip.prudent===2,'clip du jour : 8 pour 5 trop gros, 6 standard, 4 prudent');
ok(M.br.chal===2&&M.br.fin===1&&M.br.live===1&&M.br.live70===0&&M.br.dd===0&&M.br.dd60===1&&M.br.obj===1&&M.br.prud===1&&M.br.stop===-1,'branche conseillée : challenge T4, financé T2 – T3, live T2 – T3 (T1 sous 80 %), drawdown faible T1, objectif proche un cran de moins, prudence T2 – T3, stop aucune');
ok(M.br.auDela===0&&M.br.dedans===2&&M.br.sans===2,'branche : T4 sur un financé = au-delà du conseil → rouge ; T1 → vert ; sans choix, le conseil (T1) est pris');
ok(M.jour.base===2&&M.jour.cram===1&&/Le vendredi concentre 3 de tes 5 cramages/.test(M.jour.cramAl)&&M.jour.annonce===1&&/NFP à 14:30/.test(M.jour.annAl),'jour : favorable ; cramages concentrés → un cran de moins et l’alerte ; annonce à fort impact → un cran de moins');
ok(M.jour.comp===1&&/3 séances compliquées sur 5 le vendredi/.test(M.jour.compAl),'séances compliquées (3 sur 5) → un cran de moins');
ok(M.jour.lundi===1&&M.jour.peu&&M.jour.weekend===0,'trois séances le lundi seulement : neutre (pas assez) ; le samedi : défavorable');
ok(M.heure.prime===2&&M.heure.hors===0&&M.heure.acc===1&&M.heure.peu===2&&M.heure.peuDef===1&&M.heure.dans===1,'heure : fenêtre gagnante prime time, perdante hors zone, séance US entière acceptable ; sans trades, l’ouverture US = prime time ; CPI dans la fenêtre');
ok(M.pos.niv===2&&M.pos.proche==='pdh'&&/^6 pts sous le plus haut de la veille \(31 824\), au-dessus de la clôture \(31 790\)\. Dans le haut du range d’hier \(99 %\)\.$/.test(M.pos.phrase.replace(/ /g,' ')),'position : près du plus haut de la veille → extrême de zone : « '+M.pos.phrase+' »');
ok(M.posMil===0&&M.posZone===1,'au milieu du range de la veille → milieu de range ; ailleurs → zone correcte');
ok(M.mxNews===0&&M.mxTombee===2,'macro : CPI à venir → news majeure ; tombé depuis plus d’une heure → dégagé');
ok(M.mxAgite.niv===1&&/asie/.test(M.mxAgite.pes)&&/semis/.test(M.mxAgite.pes)&&/^Calme relatif : contexte agité/.test(M.mxAgite.resume),'semis −2,5 % et Asie −2 % → calme relatif : '+M.mxAgite.resume);
ok(M.mxDegage.niv===2&&/^Dégagé/.test(M.mxDegage.resume),'rien ne pèse → dégagé : '+M.mxDegage.resume);
ok(M.mxVide.niv===2&&M.mxVide.indispo===7&&M.mxVide.n===7,'toutes les sources absentes : sept composantes « indisponible », sans erreur');
ok(/attend une baisse de 0,1[78] pt d’ici mars 2027/.test(M.mxTaux),'fed funds : '+M.mxTaux);
ok(M.feuJour==='stop,prudence,vert,','le feu du jour ne remonte pas au-dessus de la journée sans clip ni branche : 7/16 → stop (et non 11/20 prudence) ; 11/16 → prudence (et non 15/20 vert) ('+M.feuJour+')');
ok(M.feu==='vert,prudence,prudence,stop,stop,vert','le feu sur 20 : 15 et 2 rouges vert, 3 rouges prudence, 12 prudence, 9 stop, 5 rouges stop ; 12 sur 16 = 15 sur 20, vert ('+M.feu+')');

// ══════════ 2. L'écran ══════════
const bt=await p.evaluate(()=>{const b=document.querySelector('.phase-rit');return b&&{vu:b.getClientRects().length>0,txt:b.textContent.trim(),title:b.hasAttribute('title')}});
ok(bt&&bt.vu&&/ÉQUATION DU RISQUE|Équation du risque/i.test(bt.txt)&&!bt.title,'le bouton « Équation du risque » est là : '+(bt&&bt.txt));
await p.click('.phase-rit');await p.waitForTimeout(300);await p.clock.runFor(600);await p.waitForTimeout(300);
await p.waitForFunction(()=>document.querySelectorAll('#eq .eq-src.ok').length===5,null,{timeout:6000}).catch(()=>{});
const s0=await p.evaluate(()=>{const e=document.getElementById('eq');return {on:e.classList.contains('on'),pos:getComputedStyle(e).position,z:+getComputedStyle(e).zIndex,
  tuiles:document.querySelectorAll('#eq .eq-t').length,lock:document.querySelectorAll('#eq .eq-t.eq-lock').length,segs:document.querySelectorAll('#eq .eq-seg').length,segL:document.querySelectorAll('#eq .eq-seg.lock').length,
  ancien:!!document.querySelector('.jdr.on'),scroll:getComputedStyle(document.body).overflow,date:document.querySelector('#eq .eq-date span').textContent,
  srcs:[...document.querySelectorAll('#eq .eq-src')].map(s=>s.className.split(' ')[1]+':'+s.textContent),titles:document.querySelectorAll('#eq [title]').length,
  selects:document.querySelectorAll('#eq select').length,cases:[...document.querySelectorAll('#eq input[type=checkbox]')].length}});
ok(s0.on&&s0.pos==='fixed'&&s0.z>=2000&&!s0.ancien,'l’écran s’ouvre en plein écran, au-dessus de l’app');
ok(s0.tuiles===12&&s0.lock===2&&s0.segs===12&&s0.segL===2,'douze paramètres : 10 tuiles notées + 2 verrouillées ; la roue garde ses 12 segments, dont 2 au cadenas');
ok(/Aujourd’hui/.test(s0.date)&&/mercredi 14 octobre/.test(s0.date),'la journée : '+s0.date);
ok(s0.scroll==='hidden','la page derrière ne défile plus');
ok(s0.srcs.filter(x=>/^ok:/.test(x)).length===5&&/Marché/.test(s0.srcs[0]),'cinq sources au vert : '+s0.srcs.join(' | '));
ok(!s0.titles&&!s0.selects&&!s0.cases,'ni title, ni menu natif, ni case native');
const noms=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-t')].map(t=>t.id.replace('eq-t-','')).join('|'));
ok(noms==='amplitude|retracement|volatilite|carnet|position|jour|macro|heure|clipsize|branche|dynamique|matelas','les tuiles dans l’ordre des familles (le marché, le moment, tes comptes), puis dynamique et matelas, non notés : '+noms);
const opts=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-macro .eq-n span')].map(s=>s.textContent).join('/'));
ok(opts==='News majeure/Calme relatif/Dégagé','les trois niveaux gardés (macro : '+opts+')');

// ── Les familles : quatre sections, chacune sa couleur d'identité, jamais celle d'un état ──
// Une couleur calculée (rgb(), rgba() ou color(srgb …)), posée sur un fond opaque, et le contraste WCAG.
const couleurs=await p.evaluate(()=>{
  const lire=s=>{s=String(s).trim();let m=/^rgba?\(([^)]+)\)$/.exec(s);if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v[3]==null?1:v[3]}}
    m=/^color\(srgb ([^)]+)\)$/.exec(s);if(m){const v=m[1].split(/[\s\/]+/).filter(Boolean).map(Number);return {r:v[0]*255,g:v[1]*255,b:v[2]*255,a:v[3]==null?1:v[3]}}
    if(/^#[0-9a-f]{6}$/i.test(s))return {r:parseInt(s.slice(1,3),16),g:parseInt(s.slice(3,5),16),b:parseInt(s.slice(5,7),16),a:1};return null};
  const sur=(c,f)=>({r:c.r*c.a+f.r*(1-c.a),g:c.g*c.a+f.g*(1-c.a),b:c.b*c.a+f.b*(1-c.a),a:1});
  const lum=c=>{const l=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*l(c.r)+.7152*l(c.g)+.0722*l(c.b)};
  const ctr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const page={r:5,g:5,b:6,a:1},tuile={r:26,g:26,b:29,a:1};   // le fond de la page, et le haut (le plus clair) du verre d'une tuile
  const v=s=>getComputedStyle(s).getPropertyValue('--eq-c').trim().toUpperCase();
  const secs=[...document.querySelectorAll('#eq .eq-main > section.eq-fam')].map(s=>{
    const c=lire(v(s));
    return {id:s.id,c:v(s),titre:s.querySelector('h2').textContent,icone:Math.round(ctr(lire(getComputedStyle(s.querySelector('.eq-fam-i')).color),tuile)*10)/10,
      tuiles:[...s.querySelectorAll('.eq-t')].map(t=>{const b=lire(getComputedStyle(t).borderTopColor),i=t.querySelector('.eq-t-i,.eq-lock-i');
        return {id:t.id.replace('eq-t-',''),c:v(t),lock:t.classList.contains('eq-lock'),ico:t.classList.contains('eq-lock')?getComputedStyle(i).backgroundColor:getComputedStyle(i).color,
          contour:t.classList.contains('eq-lock')?null:Math.round(Math.min(ctr(sur(b,tuile),tuile),ctr(sur(b,page),page))*100)/100}})};
  });
  const ent=document.querySelector('#eq .eq-ent'),be=lire(getComputedStyle(ent).borderTopColor);
  return {secs,entContour:Math.round(Math.min(ctr(sur(be,tuile),tuile),ctr(sur(be,page),page))*100)/100,ordre:EQ_ORDRE.join('|'),
    rgb:Object.fromEntries(EQ_FAM.map(F=>{const c=lire(F.c);return [F.id,'rgb('+c.r+', '+c.g+', '+c.b+')']}))};
});
const F4=couleurs.secs.map(s=>s.id.replace('eq-f-','')).join('|'),cs=couleurs.secs.map(s=>s.c);
ok(F4==='marche|moment|comptes|entree'&&couleurs.secs.map(s=>s.titre).join('|')==='Le marché|Le moment|Tes comptes|À chaque entrée','quatre familles en sections : '+couleurs.secs.map(s=>s.titre+' '+s.c).join(' · '));
ok(new Set(cs).size===4&&cs.every(c=>/^#[0-9A-F]{6}$/.test(c))&&!cs.some(c=>['#2FCB6E','#4BE08A','#F2555A','#FF8A8E','#D4AF37','#F0B44C','#F5A524','#14B8A6','#2DD4BF'].includes(c)),'quatre couleurs d’identité, toutes différentes, aucune couleur d’état (vert, rouge, ambre, or) ni turquoise');
const malTeintes=couleurs.secs.flatMap(s=>s.tuiles.filter(t=>!(t.c===s.c&&t.ico===couleurs.rgb[s.id.replace('eq-f-','')])).map(t=>t.id+' '+t.c+' '+t.ico));
ok(couleurs.secs.every(s=>s.tuiles.length)&&!malTeintes.length,'chaque tuile porte la couleur de sa famille (contour, liseré, icône)'+(malTeintes.length?' : '+malTeintes.join(' | '):''));
ok(couleurs.secs.every(s=>s.icone>=3)&&couleurs.secs.every(s=>s.tuiles.every(t=>t.lock||t.contour>=3))&&couleurs.entContour>=3,
  'contrastes ≥ 3:1 : icônes ('+couleurs.secs.map(s=>s.icone).join(', ')+'), contours des tuiles (au plus faible '+Math.min(...couleurs.secs.flatMap(s=>s.tuiles.filter(t=>!t.lock).map(t=>t.contour)))+'), bande « À chaque entrée » ('+couleurs.entContour+')');
ok(couleurs.ordre==='amplitude|retracement|volatilite|carnet|position|jour|macro|heure|clipsize|branche|dynamique|matelas','un seul ordre partout (roue, sections, pas à pas) : '+couleurs.ordre);
// Le niveau se lit sans la couleur de famille : le mot et le point d'état, la pastille choisie aux couleurs d'état.
const etats=await p.evaluate(()=>EQ_NOTES.map(id=>{const t=document.getElementById('eq-t-'+id),e=t.querySelector('.eq-etat'),on=t.querySelector('.eq-n.on');
  return {id,txt:e&&e.textContent,n:e&&(/\bn(\d)\b/.exec(e.className)||[])[1],onN:on&&(/\bn(\d)\b/.exec(on.className)||[])[1],on:on&&on.textContent,
    onBord:on&&getComputedStyle(on).borderTopColor,etatBord:e&&getComputedStyle(e).borderTopColor,famBord:getComputedStyle(t).borderTopColor}}));
const ETAT_RGB={0:'242, 85, 90',1:'245, 165, 36',2:'47, 203, 110'};
ok(etats.every(x=>x.on&&x.txt===x.on&&x.n!=null&&x.n===x.onN),'chaque tuile notée dit son niveau en mot, avec son point d’état, à côté de sa valeur ('+etats.map(x=>x.txt).join(', ')+')');
ok(etats.every(x=>x.onBord.indexOf(ETAT_RGB[x.n])>=0&&x.etatBord.indexOf(ETAT_RGB[x.n])>=0&&x.onBord!==x.famBord),'le niveau choisi et la pastille d’état sont aux couleurs d’état (rouge, ambre, vert), jamais à celle de la famille');
// La roue : les segments dans l'ordre des familles, l'anneau fin découpé par famille (à sa couleur), leurs noms.
const roue=await p.evaluate(()=>({segs:[...document.querySelectorAll('#eq .eq-seg')].map(g=>g.className.baseVal.match(/f-(\w+)/)[1]).join(','),
  anneau:[...document.querySelectorAll('#eq .eq-fa')].map(a=>getComputedStyle(a).stroke),noms:[...document.querySelectorAll('#eq .eq-fl')].map(t=>t.textContent).join(','),
  nomsVus:[...document.querySelectorAll('#eq .eq-fl')].filter(t=>getComputedStyle(t).display!=='none').length,
  niv:[...document.querySelectorAll('#eq .eq-seg:not(.lock):not(.vide) path')].every(x=>/242, 85, 90|245, 165, 36|47, 203, 110/.test(getComputedStyle(x).stroke))}));
ok(roue.segs==='marche,marche,marche,marche,marche,moment,moment,moment,comptes,comptes,entree,entree'&&roue.anneau.length===4&&roue.anneau.every((c,i)=>c===couleurs.rgb[['marche','moment','comptes','entree'][i]])
  &&roue.noms==='Marché,Moment,Comptes,Entrée'&&roue.niv,'la roue : segments aux couleurs du niveau, rangés par famille, et l’anneau des familles à leurs couleurs ('+roue.noms+(roue.nomsVus?'':', noms masqués sur un petit écran')+')'
  +(roue.niv?'':' — segments : niveau hors des couleurs d’état')+(roue.anneau.join()===Object.values(couleurs.rgb).join()?'':' — anneau : '+roue.anneau.join(' / ')+' ≠ '+Object.values(couleurs.rgb).join(' / '))+(roue.segs.startsWith('marche,marche')?'':' — ordre : '+roue.segs));
ok(mobile?roue.nomsVus===0:roue.nomsVus===4,'les noms des familles autour de la roue : '+(mobile?'masqués sur téléphone (roue réduite)':'lisibles'));
// Ce qui pèse : chaque pastille à la couleur de la famille de son paramètre.
const pese=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-pp[data-id]')].map(b=>b.dataset.id+':'+getComputedStyle(b).getPropertyValue('--eq-c').trim().toUpperCase()));
ok(pese.length>=4&&pese.every(x=>{const [id,c]=x.split(':');return c===couleurs.secs.find(s=>s.tuiles.some(t=>t.id===id)).c}),'« Contre toi » et « À surveiller » : chaque pastille à la couleur de sa famille ('+pese.length+')');
// La bande « À chaque entrée » : sobre, les deux non négociables côte à côte (empilés sur téléphone).
const bande=await p.evaluate(()=>{const e=document.querySelector('#eq-f-entree .eq-ent'),L=[...e.querySelectorAll('.eq-lock')].map(x=>x.getBoundingClientRect());
  return {n:L.length,h:Math.round(e.getBoundingClientRect().height),cote:L.length===2&&Math.abs(L[0].top-L[1].top)<2,lien:!!e.querySelector('.eq-lien'),tag:e.querySelectorAll('.eq-lock-tag').length}});
ok(bande.n===2&&bande.tag===2&&bande.lien&&(mobile?bande.h<420:bande.cote&&bande.h<200),'dynamique et matelas : une bande de rappel sobre ('+bande.h+' px'+(bande.cote?', côte à côte':'')+')');
// Les cibles au doigt : 40 px au moins sur téléphone.
if(mobile){
  const cibles=await p.evaluate(()=>{const sel='#eq .eq-n,#eq .eq-nv,#eq .eq-cp-v button,#eq .eq-det-b,#eq .eq-note-b,#eq .eq-sens button,#eq .eq-chip,#eq .eq-rond,#eq .eq-go,#eq .eq-pp,#eq .eq-lien,#eq .eq-cp-r,#eq .eq-cp-plus,#eq .eq-cp-br button,#eq .eq-rail button,#eq .eq-pil';
    return [...document.querySelectorAll(sel)].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {c:b.className||b.parentElement.className,rail:!!b.closest('.eq-rail'),h:Math.round(r.height)}}).filter(x=>x.h<(x.rail?36:40))});
  ok(!cibles.length,'téléphone : les commandes font au moins 40 px de haut (36 dans le rail Tableau / Pas à pas, 40 avec lui)'+(cibles.length?' : '+cibles.slice(0,5).map(x=>x.c+' '+x.h).join(' | '):''));
}

const tuile=id=>p.evaluate(id=>{const t=document.getElementById('eq-t-'+id),on=t.querySelector('.eq-n.on');
  return {niv:on?on.textContent:'',badge:(t.querySelector('.eq-badge')||{}).textContent||'',cle:(t.querySelector('.eq-cv b')||{}).textContent||'',cs:(t.querySelector('.eq-cv span')||{}).textContent||'',
    pq:(t.querySelector('.eq-pq')||{}).textContent||'',src:(t.querySelector('.eq-t-src')||{}).textContent||'',lignes:[...t.querySelectorAll('.eq-cp')].map(l=>l.textContent),
    det:!!t.querySelector('.eq-det-b')}},id);
const comptes=await p.evaluate(()=>EQ.f.accs.slice().sort().join(','));
ok(comptes==='MT-ALPHA,MT-APEX,MT-TPT','les comptes de la dernière équation sont repris : '+comptes);
let t=await tuile('amplitude');
ok(t.niv==='Limite'&&/Marché NQ/.test(t.badge)&&/65 → 75 pts/.test(t.cle)&&/ATR pondéré 390 pts/.test(t.pq)&&/VXN 22,00 \(moyenne 20,00\)/.test(t.pq)&&/seuil 65 pts \(challenge\), 70 \(financé\), 75 \(live\)/.test(t.pq),
  'amplitude : '+t.niv+' · '+t.cle+' — '+t.pq.slice(0,140));
ok(t.lignes.length===3&&/Apex EOD 50K/.test(t.lignes[0])&&/2,7 mouv/.test(t.lignes[0])&&/Alpha Zero 50K/.test(t.lignes[1])&&/6,1 mouv/.test(t.lignes[1]),'une ligne par compte visé, avec son conseil et ses mouvements par séance');
ok(t.det&&/donnée de 08:35/.test(t.src),'la source et l’heure de la donnée : '+t.src);
t=await tuile('retracement');
ok(t.niv==='Aucun'&&/↑↓\s*8\d %/.test(t.cle)&&/marché directionnel/.test(t.pq),'retracement : '+t.niv+' · '+t.cle+' — '+t.pq.slice(-90));
t=await tuile('jour');
ok(t.niv==='Neutre'&&/Mercredi/.test(t.cle)&&/4 séances, 75 % gagnantes, en moyenne \+\$273/.test(t.pq)&&/annonce à fort impact/.test(t.pq)&&/CPI à 14:30/.test(t.pq),'jour : favorable d’après tes séances, un cran de moins pour le CPI → '+t.niv);
t=await tuile('heure');
ok(t.niv==='Acceptable'&&t.lignes.length===3&&/15:30 → 18:00/.test(t.lignes[0])&&/Pas d’horaire/.test(t.lignes[1]),'heure : la fenêtre la plus faible (séance US par défaut) → '+t.niv);
const hNiv=await p.evaluate(()=>EQ.auto.heure.cpt['MT-APEX'].niv);
ok(hNiv===2,'la fenêtre d’Apex (15:30 → 18:00) couvre des heures gagnantes de son carnet : prime time');
t=await tuile('volatilite');
ok(t.niv==='Idéale'&&/VXN 22,00/.test(t.cle)&&/peur reste stable/.test(t.pq),'volatilité : '+t.niv+' · '+t.cle);
t=await tuile('carnet');
ok(t.niv==='Pour moi'&&/Haussière/.test(t.cle)&&/privilégie les achats/.test(t.pq),'tendance : '+t.cle+' — '+t.pq.slice(-60));
t=await tuile('position');
ok(t.niv==='Extrême de zone'&&/NQ 31 818/.test(t.cle.replace(/ /g,' '))&&/6 pts sous le plus haut de la veille/.test(t.cs+t.pq),'où on se situe : '+t.cle+' · '+t.cs);
t=await tuile('macro');
ok(t.niv==='News majeure'&&t.cle==='14:30 CPI, Core CPI'&&/Forex Factory/.test(t.badge),'macro : '+t.niv+' · '+t.cle);
const mxc=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-macro .eq-mxc')].map(c=>c.className.replace('eq-mxc','').trim()+':'+c.querySelector('b').textContent+' '+c.querySelector('em').textContent));
ok(mxc.length===6&&mxc.some(x=>/Pétrole \+0,5 %/.test(x))&&mxc.some(x=>/^pos:Poids lourds/.test(x))&&mxc.some(x=>/Fed et taux 3,75 – 4,00 %/.test(x))&&mxc.some(x=>/Le fil 3 titres/.test(x)),'macro en composantes, avec leur couleur : '+mxc.join(' | '));
const pre=await p.evaluate(()=>EQ.preFeu);
ok(pre==='prudence','le feu sans clip ni branche : '+pre+' (9 sur 16, deux rouges)');
t=await tuile('clipsize');
ok(t.niv==='Prudent'&&t.lignes.length===3&&/conseil 1 contrat · base 2 \(ta discipline\)/.test(t.lignes[0])&&/conseil 1 contrat/.test(t.lignes[2]),'clip size : prudence → demi-taille ; un conseil par compte : '+t.lignes.map(l=>l.replace(/\s+/g,' ').slice(0,60)).join(' | '));
t=await tuile('branche');
ok(t.niv==='T2 – T3'&&/T2 – T3/.test(t.cle)&&/sans choix/.test(t.cs+t.pq),'branche : '+t.cle+' · '+t.cs);
const brT=await p.evaluate(()=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>EQ.auto.branche.cpt[n].conseil).join(','));
ok(brT==='1,1,0','branche conseillée : Apex T2 – T3 (drawdown non renseigné, prudence), Alpha T2 – T3, TPT (live) T1');
const h0=await p.evaluate(()=>({t:document.querySelector('#eq .eq-titre').textContent,c:document.querySelector('#eq .eq-r-c').textContent,cpt:document.querySelector('#eq .eq-cpt').textContent,
  lock:[...document.querySelectorAll('#eq .eq-lock')].map(l=>l.textContent),ecrit:!!getUserData().rituals['2026-10-14']}));
ok(/Prudence/.test(h0.t)&&/^12\/20Prudence$/.test(h0.c)&&/2 au rouge/.test(h0.cpt)&&/10 automatiques/.test(h0.cpt),'les dix se remplissent seuls : 12 / 20, prudence ('+h0.c+' · '+h0.cpt+')');
ok(/Pas de dynamique, pas d’entrée\./.test(h0.lock[0])&&/Exigée à chaque entrée/.test(h0.lock[0])&&/Pas de matelas, pas d’entrée\./.test(h0.lock[1])&&/Exigé à chaque entrée/.test(h0.lock[1]),'dynamique et matelas : conditions d’entrée, non négociables');
ok(!h0.ecrit,'ouvrir sans rien toucher n’écrit rien');
const lockClic=await p.evaluate(()=>{eqNiv('dynamique',2);return {n:(EQ.f.n.dynamique||{}).niv,c:document.querySelector('#eq .eq-r-c').textContent}});
ok(lockClic.n==null&&lockClic.c==='12/20Prudence','dynamique et matelas hors du score : un niveau ne s’y règle pas');
// L'avis en blocs
const av=await p.evaluate(()=>({tete:(document.querySelector('#eq .eq-av-tete')||{}).textContent,blocs:[...document.querySelectorAll('#eq .eq-av-b h3')].map(h=>h.textContent),
  marche:[...document.querySelectorAll('#eq .eq-av-b.le-marche li')].map(l=>l.textContent),cpts:[...document.querySelectorAll('#eq .eq-av-cpt')].map(l=>l.textContent),
  al:[...document.querySelectorAll('#eq .eq-av-b.alertes li')].map(l=>l.textContent),txt:eqAvisPropose()}));
ok(/^Prudence · 12\/20 — demi-taille\.$/.test(av.tete)&&av.blocs.join(',')==='Le marché,Tes comptes · 3,Alertes,Rappel','l’avis en blocs : '+av.tete+' — '+av.blocs.join(', '));
ok(av.marche.length===6&&/^Amplitude/.test(av.marche[0])&&/Macro/.test(av.marche[5])&&/privilégie les achats/.test(av.marche.join(' ')),'le marché en six lignes');
ok(av.cpts.length===3&&/Apex EOD 50K/.test(av.cpts[0])&&/1 contrat/.test(av.cpts[0])&&/jusqu’à T2 – T3/.test(av.cpts[0])&&/attendre 65 pts/.test(av.cpts[0])&&/15:30 → 18:00/.test(av.cpts[0])&&/feu prudence/.test(av.cpts[0]),'une ligne par compte : '+av.cpts[0]);
ok(av.al.some(x=>/CPI à 14:30 : Alpha Zero 50K flat de 14:28 à 14:32/.test(x)),'alertes : le CPI et la règle news de la firme ('+av.al.join(' | ')+')');
ok(/\nRappel\n· Dynamique et matelas à chaque entrée, sinon pas d’entrée\./.test(av.txt)&&av.txt.split('\n').length>12,'le texte de l’avis : une ligne par point');
await shot('tableau');
await p.evaluate(()=>document.getElementById('eq-avis-s').scrollIntoView({block:'start'}));await p.waitForTimeout(120);await shot('avis');
const avFam=await p.evaluate(()=>({fl:[...document.querySelectorAll('#eq .eq-av-b.le-marche .eq-av-fl')].map(x=>x.textContent).join(','),
  macro:!!document.querySelector('#eq .eq-av-b.le-marche .eq-av-fl + ul li.fam'),puces:[...document.querySelectorAll('#eq .eq-av-cpt:first-child u.fam')].map(u=>u.textContent+':'+getComputedStyle(u).getPropertyValue('--eq-c').trim().toUpperCase())}));
ok(avFam.fl==='Le moment'&&avFam.macro&&avFam.puces.length===4&&avFam.puces.some(x=>/contrat:#F26BC9/.test(x))&&avFam.puces.some(x=>/pts:#4D9DFF/.test(x))&&avFam.puces.some(x=>/→.*:#A98BFF/.test(x)),
  'l’avis : les lignes du marché regroupées par famille (la macro sous « Le moment »), les puces d’un compte à la couleur de la famille qui les donne ('+avFam.puces.join(' | ')+')');

// ── Le sommaire : une pastille par section ; un clic y mène, la section lue s'allume ──
const nav=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-nv')].map(b=>({a:b.dataset.aller,t:b.textContent,c:getComputedStyle(b).getPropertyValue('--eq-c').trim().toUpperCase()})));
const sousScores=await p.evaluate(()=>EQ_FAM.filter(F=>!F.lock).map(F=>F.ids.reduce((x,id)=>x+(eqEtat(id).niv||0),0)+'/'+F.ids.length*2));
ok(nav.map(x=>x.a).join('|')==='eq-haut-s|eq-avis-s|eq-f-marche|eq-f-moment|eq-f-comptes|eq-f-entree|eq-hist-s'&&nav.slice(2,6).every((x,i)=>x.c===couleurs.secs[i].c)
  &&sousScores.every((s,i)=>nav[2+i].t.replace(/\s/g,'').indexOf(s)>=0),'le sommaire : le feu, l’avis, une pastille par famille à sa couleur avec son sous-score ('+nav.slice(2,5).map(x=>x.t).join(' · ')+'), l’historique');
const sousLaBarre=id=>p.evaluate(id=>{const m=document.getElementById('eq'),s=document.getElementById(id),t=document.querySelector('#eq .eq-tete');
  return {haut:Math.round(s.getBoundingClientRect().top-t.getBoundingClientRect().bottom),on:(document.querySelector('#eq .eq-nv.on')||{}).dataset.aller,
    bas:m.scrollTop+m.clientHeight>=m.scrollHeight-4,cur:(document.querySelector('#eq .eq-nv[aria-current="true"]')||{}).dataset.aller}},id);
for(const id of ['eq-f-moment','eq-f-entree','eq-hist-s','eq-f-marche','eq-avis-s']){
  await p.click('#eq .eq-nv[data-aller="'+id+'"]');
  await p.waitForFunction(id=>{const m=document.getElementById('eq'),s=document.getElementById(id),t=document.querySelector('#eq .eq-tete');
    return Math.abs(s.getBoundingClientRect().top-t.getBoundingClientRect().bottom)<=30||m.scrollTop+m.clientHeight>=m.scrollHeight-4},id,{timeout:4000}).catch(()=>{});
  await p.waitForTimeout(200);
  const r=await sousLaBarre(id);
  ok(r.on===id&&r.cur===id&&(Math.abs(r.haut)<=30||r.bas),'sommaire → « '+id.replace(/^eq-(f-)?/,'').replace(/-s$/,'')+' » : la section vient sous la barre ('+r.haut+' px'+(r.bas?', bas de page':'')+'), sa pastille s’allume');
}
// La lecture : le défilement seul (sans clic) allume la pastille de la section lue ; le haut passé, « Poser » reste à portée.
const lecture=[];
for(const id of ['eq-f-marche','eq-f-comptes','eq-f-moment']){
  await p.evaluate(id=>{const m=document.getElementById('eq'),s=document.getElementById(id);m.dispatchEvent(new WheelEvent('wheel'));
    m.scrollTop+=s.getBoundingClientRect().top-document.querySelector('#eq .eq-tete').getBoundingClientRect().bottom-10},id);
  await p.waitForTimeout(300);
  lecture.push(await p.evaluate(()=>(document.querySelector('#eq .eq-nv.on')||{}).dataset.aller));
}
const poserNav=await p.evaluate(()=>{const d=document.querySelector('#eq .eq-nav-d');return {on:d.classList.contains('on'),vu:getComputedStyle(d).display!=='none'}});
ok(lecture.join(',')==='eq-f-marche,eq-f-comptes,eq-f-moment','la pastille suit la lecture (IntersectionObserver) : '+lecture.join(', '));
ok(mobile?!poserNav.vu:poserNav.on,mobile?'téléphone : le sommaire garde toute la place pour ses pastilles':'le haut passé, « Poser l’équation » reste dans le sommaire');
await shot('sommaire');
// La roue mène à la tuile et l'allume dans la couleur de sa famille.
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);await p.waitForTimeout(150);
await p.locator('#eq .eq-seg.f-moment').nth(1).dispatchEvent('click');
await p.waitForFunction(()=>{const t=document.getElementById('eq-t-macro'),r=t.getBoundingClientRect();return r.top>=0&&r.top<innerHeight*.6},null,{timeout:4000}).catch(()=>{});
await p.waitForTimeout(150);
const vise=await p.evaluate(()=>{const t=document.querySelector('#eq .eq-t.vise');if(!t)return null;const r=t.getBoundingClientRect();
  return {id:t.id,c:getComputedStyle(t).getPropertyValue('--eq-c').trim().toUpperCase(),on:document.querySelector('#eq .eq-nv.on').dataset.aller,vu:r.top<innerHeight&&r.bottom>0,
    lueur:getComputedStyle(t,'::after').boxShadow}});
ok(vise&&vise.id==='eq-t-macro'&&vise.c===couleurs.secs[1].c&&vise.on==='eq-f-moment'&&vise.vu&&/169, 139, 255/.test(vise.lueur),'un clic sur un segment de la roue mène à sa tuile (contexte macro) et l’allume dans la couleur du moment'
  +(vise&&vise.id==='eq-t-macro'&&vise.vu&&vise.on==='eq-f-moment'?'':' — '+JSON.stringify(vise)));
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);await p.waitForTimeout(200);

// ── 3. Saisies par compte : jamais écrasées ; ↺ rend le conseil ──
await p.fill('#eq-t-amplitude .eq-cp:nth-child(1) input','50');await p.press('#eq-t-amplitude .eq-cp:nth-child(1) input','Tab');await p.waitForTimeout(120);
let a1=await p.evaluate(()=>({r:EQ.auto.amplitude.cpt['MT-APEX'],c:EQ.f.cpt['MT-APEX'].amplitude,l:document.querySelector('#eq-t-amplitude .eq-cp').textContent,ecrit:!!getUserData().rituals['2026-10-14']}));
ok(a1.r.seuil===50&&a1.r.man&&a1.r.sous&&a1.c.man&&a1.c.val===50&&a1.c.c===65&&/sous le minimum de ta stratégie/.test(a1.l)&&a1.ecrit,'Apex : 50 pts tapés à la main → gardés, signalés sous le minimum (conseil 65)');
await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-v button:nth-child(3)');await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-v button:nth-child(3)');await p.waitForTimeout(100);
await p.click('#eq-t-branche .eq-cp:nth-child(2) .eq-cp-br button.n0');await p.waitForTimeout(100);
let cb=await p.evaluate(()=>({clip:EQ.auto.clipsize.cpt['MT-APEX'],br:EQ.auto.branche.cpt['MT-ALPHA'],tc:document.querySelector('#eq-t-clipsize .eq-n.on').textContent,tb:document.querySelector('#eq-t-branche .eq-n.on').textContent,
  al:eqAlertes().join(' | ')}));
ok(cb.clip.clip===3&&cb.clip.niv===0&&cb.tc==='Trop gros','Apex : 3 contrats pour un conseil de 1 → trop gros (la tuile prend le plus faible)');
ok(cb.br.choix===0&&cb.br.niv===0&&cb.br.auDela&&cb.tb==='T4 et au-delà','Alpha : T4 choisi au-delà du conseil (T2 – T3) → rouge');
ok(/Apex EOD 50K : 3 contrats, au-delà du conseil \(1\)/.test(cb.al)&&/Alpha Zero 50K : branche T4 et au-delà au-delà du conseil/.test(cb.al),'alertes : '+cb.al.slice(0,200));
// La source se relit : rien de ce qui a été tapé ne bouge.
await p.evaluate(()=>{EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(400);await p.waitForTimeout(250);
cb=await p.evaluate(()=>({a:EQ.auto.amplitude.cpt['MT-APEX'].seuil,c:EQ.auto.clipsize.cpt['MT-APEX'].clip,b:EQ.auto.branche.cpt['MT-ALPHA'].choix}));
ok(cb.a===50&&cb.c===3&&cb.b===0,'la source relue n’écrase aucune saisie par compte');
// ↺ rend le conseil
await p.click('#eq-t-amplitude .eq-cp:nth-child(1) .eq-cp-r');await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-r');await p.click('#eq-t-branche .eq-cp:nth-child(2) .eq-cp-r');await p.waitForTimeout(120);
cb=await p.evaluate(()=>({a:EQ.auto.amplitude.cpt['MT-APEX'].seuil,c:EQ.auto.clipsize.cpt['MT-APEX'].clip,b:EQ.auto.branche.cpt['MT-ALPHA'].choix,s:document.querySelector('#eq .eq-r-c').textContent}));
ok(cb.a===65&&cb.c===1&&cb.b==null&&cb.s==='12/20Prudence','↺ rend le seuil (65), le clip (1) et la branche conseillés : '+cb.s);
// Un niveau changé à la main sur la tuile reste, même quand la source est relue.
await p.click('#eq-t-volatilite .eq-n.n0');await p.waitForTimeout(80);
await p.evaluate(()=>{EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(400);await p.waitForTimeout(250);
t=await tuile('volatilite');
let st=await p.evaluate(()=>({c:document.querySelector('#eq .eq-r-c').textContent,clip:EQ.auto.clipsize.cpt['MT-APEX'].conseil,pre:EQ.preFeu,retenu:!!document.querySelector('#eq .eq-retenu')}));
await shot('stop');
ok(t.niv==='Extrême'&&/Ta saisie/.test(t.badge),'volatilité réglée à la main (extrême) : la source relue ne l’écrase pas');
ok(st.pre==='stop'&&st.clip===0&&st.c==='11/20Stop'&&st.retenu,'volatilité extrême et trois rouges : la journée passe au stop, plus de taille conseillée, et le feu suit ('+st.c+')');
await p.click('#eq-t-volatilite button.eq-badge');await p.waitForTimeout(100);
t=await tuile('volatilite');
ok(t.niv==='Idéale'&&/VXN/.test(t.badge),'↺ rend la volatilité à sa source');
// Le sens du jour : vendeur → contre moi.
await p.click('#eq-t-carnet .eq-sens button:nth-of-type(2)');await p.waitForTimeout(100);
t=await tuile('carnet');
st=await p.evaluate(()=>({s:EQ.f.sens,c:document.querySelector('#eq .eq-r-c').textContent}));
ok(t.niv==='Contre moi'&&st.s==='vente','vendeur face à une tendance haussière : contre moi ('+st.c+')');
await p.click('#eq-t-carnet .eq-sens button:nth-of-type(3)');await p.waitForTimeout(100);
// L'heure : une fenêtre saisie pour Alpha va dans la Discipline.
await p.click('#eq-t-heure .eq-cp:nth-child(2) .eq-cp-plus');await p.waitForTimeout(100);
await p.evaluate(()=>{const a=document.querySelector('#eq-t-heure .eq-cp-add input[aria-label^="Début"]'),b=document.querySelector('#eq-t-heure .eq-cp-add input[aria-label^="Fin"]');a.value='15:30';b.value='17:30'});
await p.click('#eq-t-heure .eq-cp-add .eq-pil');await p.waitForTimeout(150);
let hz=await p.evaluate(()=>({h:JSON.stringify(riskData().comptes['MT-ALPHA']),niv:EQ.auto.heure.cpt['MT-ALPHA'].niv,pj:JSON.stringify(riskData().comptes['MT-APEX'].parJour),
  item:riskItems('2026-10-14').filter(x=>x.key==='hor:MT-ALPHA').map(x=>x.desc).join('')}));
ok(/"horaires":\[\{"de":"15:30","a":"17:30"\}\]/.test(hz.h)&&hz.niv===2&&hz.item==='15:30 → 17:30','la fenêtre d’Alpha (15:30 → 17:30) est écrite dans la Discipline (bilan du soir compris) et devient prime time');
await p.click('#eq-t-heure .eq-cp:nth-child(2) .eq-cp-w button');await p.waitForTimeout(120);
hz=await p.evaluate(()=>riskData().comptes['MT-ALPHA'].horaires.length);
ok(hz===0,'× retire la fenêtre (de la Discipline aussi)');
// Les non négociables rejoignent la Discipline, après confirmation.
await p.click('#eq-t-dynamique .eq-lien');await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(80);
const dq=await p.evaluate(()=>document.querySelector('.jda-ov .jda-t').textContent);
await p.click('.jda-ok');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await p.waitForTimeout(150);
const dr=await p.evaluate(()=>({r:riskData().regles.map(r=>r.label).join('|'),b:!!document.querySelector('#eq-t-dynamique .eq-lien'),d:(document.querySelector('#eq-t-dynamique .eq-lock-dsc')||{}).textContent}));
ok(/Ajouter cette règle à ta Discipline/.test(dq)&&/Dynamique présente à chaque entrée/.test(dr.r)&&!dr.b&&/Dans ta Discipline/.test(dr.d),'« Ajouter à ma Discipline » (fenêtre maison) : la règle est ajoutée, le bouton s’efface');

// ── 4. « Ta stratégie » ──
await p.click('#eq .eq-strat-b');await p.waitForTimeout(200);
const sp=await p.evaluate(()=>({on:!!document.querySelector('#eq .eq-st'),g:[...document.querySelectorAll('#eq .eq-st-g h3')].map(h=>h.textContent),n:document.querySelectorAll('#eq .eq-st-r').length,
  d:[...document.querySelectorAll('#eq .eq-st-r')].every(r=>r.querySelector('.eq-st-t span').textContent.length>15)}));
ok(sp.on&&sp.g.length===12&&sp.n>=50&&sp.d,'« Ta stratégie » : '+sp.g.length+' groupes, '+sp.n+' réglages, chacun expliqué');
await shot('strategie');
await p.fill('#eq .eq-st input[data-k="ampMin"]','80');await p.press('#eq .eq-st input[data-k="ampMin"]','Tab');await p.waitForTimeout(150);
const s80=await p.evaluate(()=>({st:getUserData().eqStrat,s:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(','),mod:document.querySelectorAll('#eq .eq-st-r.mod').length}));
ok(s80.st&&s80.st.ampMin===80&&s80.s==='80,80,80'&&s80.mod===1,'minimum à 80 : les seuils passent à 80 ('+s80.s+'), le réglage modifié est marqué');
await p.click('#eq .eq-st-f .eq-pil:not(.or)');await p.waitForSelector('.jda-ov:not(.sort)');await p.click('.jda-ok');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await p.waitForTimeout(150);
const s60=await p.evaluate(()=>({st:getUserData().eqStrat,s:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(',')}));
ok(!s60.st&&s60.s==='65,70,75','« Rétablir les valeurs conseillées » : '+s60.s);
await p.keyboard.press('Escape');await p.waitForTimeout(120);
ok(await p.evaluate(()=>!document.querySelector('#eq .eq-st')&&document.getElementById('eq').classList.contains('on')),'Échap ferme « Ta stratégie », l’équation reste ouverte');

// ── 5. Chaque tuile, dépliée (une fenêtre plus haute, pour la capture de chaque tuile entière) ──
await p.setViewportSize({width:W,height:Math.max(H,1800)});await p.waitForTimeout(150);
for(const id of ['amplitude','retracement','jour','heure','volatilite','carnet','clipsize','position','branche','macro']){
  await p.click('#eq-t-'+id+' .eq-det-b');await p.waitForTimeout(120);
  const d=await p.evaluate(id=>{const e=document.querySelector('#eq-t-'+id+' .eq-det');return e?{svg:e.querySelectorAll('svg').length,txt:e.textContent.length}:null},id);
  ok(d&&d.txt>40,'détail de « '+id+' » : '+(d?d.svg+' graphique(s), '+d.txt+' caractères':'absent'));
  await p.evaluate(id=>document.getElementById('eq-t-'+id).scrollIntoView({block:'start'}),id);await p.waitForTimeout(60);
  await (await p.$('#eq-t-'+id)).screenshot({path:S+'shots/eq2_d_'+id+'_'+W+'.png'});
}
const dets=await p.evaluate(()=>({gb:document.querySelectorAll('#eq-t-amplitude .eq-gb').length,plein:document.querySelectorAll('#eq-t-amplitude .eq-gb.plein').length,
  jg:document.querySelectorAll('#eq-t-retracement .eq-jg').length,ef:document.querySelectorAll('#eq-t-retracement .eq-ef5 span').length,cb:!!document.querySelector('#eq-t-volatilite .eq-cb'),
  te:!!document.querySelector('#eq-t-carnet .eq-cb'),ech:document.querySelectorAll('#eq-t-position .eq-ech li:not(.prix)').length,prix:document.querySelectorAll('#eq-t-position .eq-ech li.prix').length,sem:document.querySelectorAll('#eq-t-jour .eq-sem span').length,
  hp:document.querySelectorAll('#eq-t-heure .eq-hp span').length,zq:!!document.querySelector('#eq-t-macro .eq-cb'),lo:document.querySelectorAll('#eq-t-macro .eq-lo span').length}));
await p.setViewportSize({width:W,height:H});await p.waitForTimeout(150);
ok(dets.gb===5&&dets.plein===2&&dets.jg===2&&dets.ef===5&&dets.cb&&dets.te&&dets.ech>=6&&dets.prix===1&&dets.sem===5&&dets.hp>=2&&dets.zq&&dets.lo===8,'les petits graphiques : 5 barres ATR (2 pleines), 2 jauges du retour, 5 efficacités, courbe VXN, deux jours, échelle des niveaux, jours, heures, fed funds, 8 poids lourds');

// ── 6. Poser l'équation : report par compte, Discipline cochée ──
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);
const r0=await p.evaluate(()=>({long:!!document.querySelector('#eq .eq-rep.long'),chips:[...document.querySelectorAll('#eq .eq-rep .eq-chip:not(.grp)')].map(c=>c.textContent),
  feux:[...document.querySelectorAll('#eq .eq-rep .eq-chip-f')].map(i=>i.className.split(' ')[1]).join(',')}));
ok(r0.long&&r0.chips.length===3&&r0.feux==='prudence,prudence,prudence','11 comptes actifs : les comptes visés seulement, chacun avec son feu ('+r0.feux+')');
await p.click('#eq .eq-go');await p.waitForTimeout(250);
const pz=await p.evaluate(()=>{const d=getUserData(),j=n=>{const a=d.accounts[n],pd=a[a.phase];return (pd.days.find(x=>x.date==='2026-10-14')||{}).risk||null};
  return {apex:j('MT-APEX'),alpha:j('MT-ALPHA'),tpt:j('MT-TPT'),td:j('TD-1'),dsc:(riskData().days['2026-10-14']||{}).checks||{},
    toast:document.getElementById('eq-toast').textContent,f:d.rituals['2026-10-14']}});
ok(pz.apex&&pz.apex.amplitude==='Limite · 65 pts'&&pz.alpha.amplitude==='Franche · 70 pts'&&pz.tpt.amplitude==='Franche · 75 pts','report par compte : amplitude « '+pz.apex.amplitude+' », « '+pz.alpha.amplitude+' », « '+pz.tpt.amplitude+' »');
ok(pz.apex.heure==='Prime time · 15:30 → 18:00'&&pz.alpha.heure==='Acceptable · 15:30 → 22:00'&&pz.apex.clipsize==='Prudent · 1 contrat'&&pz.apex.branche==='T2 – T3 · conseil T2 – T3'&&pz.tpt.branche==='T1 · conseil T1',
  'heure, clip, branche de chaque compte : « '+pz.apex.heure+' », « '+pz.apex.clipsize+' », « '+pz.apex.branche+' », « '+pz.tpt.branche+' »');
ok(pz.apex.dynamique==='Exigée à chaque entrée'&&pz.apex.matelas==='Exigé à chaque entrée'&&/^News majeure/.test(pz.apex.macro)&&/^Prudence · 12\/20/.test(pz.apex.avis)&&!pz.td,'dynamique et matelas « exigés », le commun et l’avis reportés ; pas sur les autres comptes');
ok(pz.f.v===2&&pz.f.score===12&&pz.f.feu==='prudence'&&pz.f.sens==='deux'&&pz.f.cpt['MT-APEX'].clipsize.c===1&&pz.f.cpt['MT-ALPHA'].amplitude.c===70&&/ATR pondéré 390/.test(pz.f.n.amplitude.pq),'la fiche v2 : score sur 20, sens, valeurs par compte, pourquoi enregistré');
ok(pz.dsc['rule:r1']===true&&/Prudence · Équation posée · reportée sur 3 comptes · Discipline cochée/.test(pz.toast),'« '+pz.toast+' »');
const fiche=await p.evaluate(()=>dayRiskCount(getUserData().accounts['MT-APEX'].challenge.days.find(x=>x.date==='2026-10-14')));
ok(fiche===12,'la fiche du compte compte 12 / 12 paramètres');

// ── 7. L'avis : modifié, il reste ; « Reprendre la proposition » ──
await p.click('#eq .eq-av-act .eq-pil');await p.waitForTimeout(120);
await p.fill('#eq-avis','Prudence : flat avant le CPI de 14:30.\nLe marché\n· Je ne prends que l’ouverture.');await p.waitForTimeout(450);await p.clock.runFor(450);
await p.click('#eq .eq-av-act .eq-pil');await p.waitForTimeout(120);
await p.click('#eq-t-position .eq-n.n1');await p.waitForTimeout(100);
let avt=await p.evaluate(()=>({eq:getUserData().rituals['2026-10-14'].eq.avis,tete:(document.querySelector('#eq .eq-av-tete')||{}).textContent,li:[...document.querySelectorAll('#eq .eq-av-b li')].map(l=>l.textContent),rep:!!document.querySelector('#eq .eq-av-h .eq-lien')}));
ok(avt.eq==='Prudence : flat avant le CPI de 14:30.\nLe marché\n· Je ne prends que l’ouverture.'&&avt.tete==='Prudence : flat avant le CPI de 14:30.'&&avt.li.length===1&&avt.rep,'l’avis réécrit reste quand un niveau change, et s’affiche en blocs');
await p.click('#eq .eq-av-h .eq-lien');await p.waitForTimeout(120);
avt=await p.evaluate(()=>getUserData().rituals['2026-10-14'].eq.avis);
ok(/^Prudence · 1\d\/20 — demi-taille\./.test(avt),'« Reprendre la proposition » : '+avt.split('\n')[0]);
await p.click('#eq-t-position .eq-badge.main');await p.waitForTimeout(100);

// ── 8. Le pas à pas : un paramètre en grand, avec son pourquoi ; les non négociables en rappel ──
await p.click('#eq .eq-rail button:nth-child(2)');await p.waitForTimeout(200);
let ps=await p.evaluate(()=>({on:!!document.querySelector('#eq .eq-pas'),nom:(document.querySelector('#eq .eq-pas-nom')||{}).textContent}));
ok(ps.on&&/L’avis du jour/.test(ps.nom),'pas à pas : tout est réglé, il s’ouvre sur l’avis');
// Dans l'ordre des familles, les deux non négociables en dernier (avant l'avis) : un rappel.
await p.evaluate(()=>eqPasAller(EQ_ORDRE.indexOf('dynamique')));await p.waitForTimeout(120);
ps=await p.evaluate(()=>({nom:document.querySelector('#eq .eq-pas-nom').textContent,lock:(document.querySelector('#eq .eq-pas-lock')||{}).textContent||'',niv:document.querySelectorAll('#eq .eq-pas-niv .eq-n').length,
  fam:(document.querySelector('#eq .eq-pas-fam')||{}).textContent||'',num:(document.querySelector('#eq .eq-pas-num')||{}).textContent||''}));
await p.keyboard.press('2');await p.waitForTimeout(150);
const ps2=await p.evaluate(()=>({n:(EQ.f.n.dynamique||{}).niv,nom:document.querySelector('#eq .eq-pas-nom').textContent}));
ok(ps.nom==='Dynamique'&&/Pas de dynamique, pas d’entrée/.test(ps.lock)&&ps.niv===0&&ps2.n==null&&ps2.nom==='Dynamique'&&/^À chaque entrée1 \/ 2$/.test(ps.fam)&&/^11/.test(ps.num),'pas à pas : la dynamique (11 / 12, « à chaque entrée ») est un rappel, « 2 » n’y règle rien');
await p.evaluate(()=>eqPasAller(EQ_ORDRE.indexOf('amplitude')));await p.waitForTimeout(120);
await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
ps=await p.evaluate(()=>{const c=document.querySelector('#eq .eq-pas-c');return {nom:document.querySelector('#eq .eq-pas-nom').textContent,pq:(document.querySelector('#eq .eq-pas-pq')||{}).textContent||'',
  fam:(document.querySelector('#eq .eq-pas-fam')||{}).textContent||'',c:getComputedStyle(c).getPropertyValue('--eq-c').trim().toUpperCase(),g:document.querySelectorAll('#eq .eq-pd-g').length,
  now:(document.querySelector('#eq .eq-pd-g.now')||{}).getAttribute&&document.querySelector('#eq .eq-pd-g.now').getAttribute('data-tip')}});
ok(ps.nom==='Retracement'&&/marché directionnel/.test(ps.pq)&&/^Le marché2 \/ 5$/.test(ps.fam)&&ps.c===couleurs.secs[0].c&&ps.g===5&&ps.now==='Le marché','→ : '+ps.nom+', avec son pourquoi, dans la couleur du marché (les points rangés par famille)');
await p.keyboard.press('3');await p.waitForTimeout(500);await p.clock.runFor(400);await p.waitForTimeout(150);
ps=await p.evaluate(()=>({nom:document.querySelector('#eq .eq-pas-nom').textContent,r:getUserData().rituals['2026-10-14'].eq.retracement,c:EQ.ctx&&eqScore().s}));
ok((ps.r==='Net · ↑↓ 83 % · ↓↑ 83 %'||/^Net/.test(ps.r))&&ps.nom==='Volatilité','« 3 » règle le retracement sur net ('+ps.r+') et passe au suivant ('+ps.nom+')');
await shot('pas');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
await p.click('#eq-t-retracement .eq-badge.main');await p.waitForTimeout(100);

// ── 9. L'historique, et les fiches d'avant (sur 24) relues ──
const hs=await p.evaluate(()=>({cases:Object.fromEntries([...document.querySelectorAll('#eq .eq-j')].map(b=>[b.textContent,b.className])),
  tips:Object.fromEntries([...document.querySelectorAll('#eq .eq-j')].map(b=>[b.textContent,b.getAttribute('data-tip')])),ph:document.querySelector('#eq .eq-hist-ph').textContent,
  moy:document.querySelector('#eq .eq-bloc-p').textContent,rr:[...document.querySelectorAll('#eq .eq-rr li')].map(l=>l.textContent)}));
ok(/ vert/.test(hs.cases['7'])&&/ prudence/.test(hs.cases['8'])&&/ stop/.test(hs.cases['9'])&&/ vert/.test(hs.cases['12'])&&/ prudence/.test(hs.cases['14']),'la mosaïque mêle les fiches sur 24 et sur 20 (7 vert, 8 prudence, 9 stop, 12 vert, 14 prudence)');
ok(/21\/24/.test(hs.tips['7'])&&/12\/20/.test(hs.tips['14'])&&/score moyen \d+,\d \/ 20/.test(hs.moy),'scores sur 24 et sur 20, moyenne ramenée sur 20 : '+hs.moy);
ok(/Les jours au feu vert, tu fais en moyenne \+\$440/.test(hs.ph),'feu ↔ P&L : '+hs.ph);
await p.click('#eq .eq-j.vert >> text="12"');await p.waitForTimeout(200);
const vieux=await p.evaluate(()=>({k:EQ.k,t:document.querySelector('#eq .eq-titre').textContent,c:document.querySelector('#eq .eq-r-c').textContent,sur:document.querySelector('#eq .eq-sur').textContent,
  am:(document.querySelector('#eq-t-amplitude .eq-n.on')||{}).textContent,cle:(document.querySelector('#eq-t-amplitude .eq-cv b')||{}).textContent,b:(document.querySelector('#eq-t-amplitude .eq-badge')||{}).textContent,
  lock:document.querySelector('#eq-t-dynamique').textContent,segL:document.querySelectorAll('#eq .eq-seg.lock').length,vol:document.querySelector('#eq-t-volatilite .eq-n.on').textContent,
  avis:document.querySelector('#eq .eq-av-z').textContent}));
ok(vieux.k==='2026-10-12'&&/Feu vert/.test(vieux.t)&&/23\/24/.test(vieux.c)&&vieux.am==='Franche'&&/140 pts/.test(vieux.cle)&&vieux.b==='Relu'&&/sur 24/.test(vieux.sur),'l’équation d’autrefois (textes) est relue sur 24 : '+vieux.t+' '+vieux.c);
ok(/Autrefois : Explosive/.test(vieux.lock)&&vieux.segL===0&&vieux.vol==='Idéale'&&/Bonne journée en vue/.test(vieux.avis),'dynamique « explosive » d’autrefois gardée dans son score ; la volatilité écrite n’est pas écrasée');
const vieuxEnt=await p.evaluate(()=>(document.querySelector('#eq-f-entree .eq-fam-sc')||{}).textContent||'');
ok(/^\d\/4$/.test(vieuxEnt),'une fiche d’autrefois (sur 24) note encore dynamique et matelas : « À chaque entrée » '+vieuxEnt);
await shot('ancienne');
await p.click('#eq .eq-jour .eq-rond >> nth=1');await p.waitForTimeout(150);
const v13=await p.evaluate(()=>({k:EQ.k,note:document.querySelector('#eq-t-amplitude .eq-note').value}));
ok(v13.k==='2026-10-13'&&v13.note==='De la place au-dessus, je surveille','un texte libre d’autrefois devient la note');
await p.click('#eq .eq-jour .eq-pil');await p.waitForTimeout(150);
ok(await p.evaluate(()=>EQ.k==='2026-10-14'),'« Aujourd’hui » revient au jour');

// ── 10. Le chiffre qui tombe : le CPI à 14:30, puis plus d'une heure après ──
horloge=Date.parse('2026-10-14T12:45:00Z');await p.clock.setSystemTime(horloge);
await p.evaluate(()=>{if(typeof MT!=='undefined'){MT.fil.titres=null}EQ.src.fil.t=0;EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(300);await p.waitForTimeout(300);
// Le fil est relu (requête asynchrone) : on attend qu'il soit arrivé plutôt qu'un délai fixe.
await p.waitForFunction(()=>/attendu/.test((document.querySelector('#eq-t-macro .eq-pq')||{}).textContent||''),null,{timeout:5000}).catch(()=>{});
let cpi=await p.evaluate(()=>({niv:document.querySelector('#eq-t-macro .eq-n.on').textContent,pq:document.querySelector('#eq-t-macro .eq-pq').textContent}));
ok(cpi.niv==='News majeure'&&/CPI à 14:30 : 0\.4% \(attendu 0\.3%\) → au-dessus/.test(cpi.pq),'14:45 : le CPI est tombé (lu dans le fil) : '+cpi.pq.slice(0,90));
horloge=Date.parse('2026-10-14T13:45:00Z');await p.clock.setSystemTime(horloge);
await p.evaluate(()=>{eqCalculerAutos();eqRendre()});await p.waitForTimeout(100);
cpi=await p.evaluate(()=>document.querySelector('#eq-t-macro .eq-n.on').textContent);
ok(cpi==='Dégagé','15:45 : plus d’une heure après, la news ne pèse plus : '+cpi);
horloge=T0;await p.clock.setSystemTime(T0);

// ── 11. Le jeu réaliste (api/equation.js, relevé le samedi 10 octobre 2026) ──
mode='reel';
await p.evaluate(()=>{EQ.src.marche={e:'',t:0,m:null};eqSources(true)});await p.clock.runFor(300);await p.waitForTimeout(400);
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.ctx&&EQ.ctx.vx&&EQ.ctx.vx.v===20.55,null,{timeout:6000}).catch(()=>{});
const rl=await p.evaluate(()=>({atr:EQ.ctx.atr&&EQ.ctx.atr.pond,L5:EQ.ctx.L5.join(','),vx:EQ.ctx.vx&&EQ.ctx.vx.v,seuils:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(','),
  autos:['amplitude','retracement','jour','heure','volatilite','carnet','clipsize','position','branche','macro'].filter(id=>EQ.auto[id]&&EQ.auto[id].niv!=null).length,
  src:document.querySelector('#eq .eq-src').textContent,pos:document.querySelector('#eq-t-position .eq-cv b').textContent,mx:[...document.querySelectorAll('#eq-t-macro .eq-mxc em')].map(e=>e.textContent).join(' ')}));
ok(Math.abs(rl.atr-439.11)<.05&&rl.L5==='2026-10-05,2026-10-06,2026-10-07,2026-10-08,2026-10-09'&&rl.vx===20.55&&rl.seuils==='65,70,75','jeu réaliste : ATR pondéré '+rl.atr.toFixed(2)+', VXN '+rl.vx+', seuils '+rl.seuils);
ok(rl.autos===10&&/vendredi/.test(rl.src)&&/NQ 31 108,75/.test(rl.pos.replace(/ /g,' ')),'les dix paramètres notés se remplissent ('+rl.autos+') ; la donnée est dite « de vendredi » ('+rl.src+') ; '+rl.pos);
ok(/\+0,4 %/.test(rl.mx)&&/3,75 – 4,00 %/.test(rl.mx),'macro réelle : '+rl.mx);
await shot('reel');
mode='syn';
await p.evaluate(()=>{EQ.src.marche={e:'',t:0,m:null};eqSources(true)});await p.clock.runFor(300);await p.waitForTimeout(300);
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.ctx&&EQ.ctx.vx&&EQ.ctx.vx.v===22,null,{timeout:6000}).catch(()=>{});

// ── 12. Rien ne déborde ──
await p.evaluate(()=>{EQ.ouv={};['amplitude','heure','macro','position'].forEach(id=>EQ.ouv[id]=1);eqRendre()});await p.waitForTimeout(150);
for(const y of [0,1]){
  const deb=await p.evaluate(()=>{const m=document.getElementById('eq'),out=[];
    m.querySelectorAll('.eq-t *,.eq-haut *,.eq-bloc *,.eq-avis2 *,.eq-fam-h *,.eq-sec-h *,.eq-top *').forEach(e=>{const b=e.closest('.eq-t,.eq-haut,.eq-bloc,.eq-avis2,.eq-fam-h,.eq-sec-h,.eq-top').getBoundingClientRect(),r=e.getBoundingClientRect();
      if(r.width&&(r.right>b.right+1||r.left<b.left-1)&&getComputedStyle(e).position!=='fixed')out.push((e.className&&e.className.baseVal!=null?e.className.baseVal:e.className)||e.tagName)});
    const nv=m.querySelector('.eq-nav').getBoundingClientRect();if(nv.right>innerWidth+1||nv.left<-1)out.push('eq-nav');
    const txt=[...m.querySelectorAll('.eq-n span,.eq-t-n b,.eq-lampe b,.eq-chip span,.eq-cp-n b,.eq-cv b,.eq-mxc em,.eq-lock-h b,.eq-fam-t h2,.eq-fam-sc b,.eq-nv span,.eq-pp b')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
    return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1,doc:document.documentElement.scrollWidth>innerWidth+1,txt:txt.slice(0,6)}});
  ok(!deb.out.length&&!deb.hx&&!deb.doc,'rien ne déborde'+(y?' (liste des comptes ouverte, détails dépliés)':' (détails dépliés)')+(deb.out.length?' : '+deb.out.join(', '):''));
  ok(!deb.txt.length,'aucun texte coupé'+(deb.txt.length?' : '+deb.txt.join(' | '):''));
  if(!y){await p.evaluate(()=>{EQ.repOuvert=true;eqRendre()});await p.waitForTimeout(100)}
}
await p.evaluate(()=>{EQ.repOuvert=false;EQ.ouv={};document.getElementById('eq').scrollTop=0;eqRendre()});await p.waitForTimeout(100);
const hh=await p.evaluate(()=>document.getElementById('eq').scrollHeight);
for(let y=0,i=0;y<hh&&i<12;y+=H-120,i++){await p.evaluate(y=>document.getElementById('eq').scrollTop=y,y);await p.waitForTimeout(80);await shot('t'+i)}
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);

// ── 13. Échap ferme ; la palette rouvre ──
await p.keyboard.press('Escape');await p.waitForTimeout(150);
const fe=await p.evaluate(()=>({on:document.getElementById('eq').classList.contains('on'),cls:document.documentElement.className,view:currentView}));
ok(!fe.on&&!/eq-actif/.test(fe.cls)&&fe.view==='dashboard','Échap ferme l’équation, la page revient');
await p.keyboard.press('Control+k');await p.waitForTimeout(250);
await p.keyboard.type('Équation');await p.waitForTimeout(200);
const pal=await p.evaluate(()=>(document.querySelector('.jdk-it.sel')||{}).textContent||'');
await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.clock.runFor(300);await p.waitForTimeout(100);
ok(/Équation du risque/.test(pal)&&await p.evaluate(()=>document.getElementById('eq').classList.contains('on')),'la palette (⌘K) ouvre l’équation');
await p.keyboard.press('Control+k');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('.jdk.on')),'⌘K ne rouvre pas la palette derrière l’équation');

// ── 14. Sans les fonctions Vercel : repli propre ──
mode='off';
await p.evaluate(()=>{fermerRituel();EQ.src={marche:{e:'',t:0,m:null},agenda:{e:'',t:0,evts:null},fil:{e:'',t:0,titres:null},cotes:{e:'',t:0,c:null},niveaux:{e:'',t:0,n:null}};
  if(typeof MT!=='undefined'){MT.agenda={evts:null,err:false,t:0};MT.cotes={c:null,err:false,t:0};MT.niveaux={n:null,err:false,t:0};MT.fil.titres=null}
  delete getUserData().rituals['2026-10-14'];ouvrirRituel()});
await p.clock.runFor(400);await p.waitForTimeout(400);
await p.waitForFunction(()=>document.querySelectorAll('#eq .eq-src.err').length===3,null,{timeout:6000}).catch(()=>{});
const sa=await p.evaluate(()=>({srcs:[...document.querySelectorAll('#eq .eq-src')].map(s=>s.className.split(' ')[1]+':'+s.textContent),
  macro:(document.querySelector('#eq-t-macro .eq-n.on')||{}).textContent,mb:(document.querySelector('#eq-t-macro .eq-badge')||{}).textContent,
  marche:['amplitude','retracement','volatilite','carnet','position'].map(id=>document.querySelector('#eq-t-'+id+' .eq-n.on')?id:'').join(''),
  heure:(document.querySelector('#eq-t-heure .eq-n.on')||{}).textContent,clip:(document.querySelector('#eq-t-clipsize .eq-n.on')||{}).textContent,jour:(document.querySelector('#eq-t-jour .eq-n.on')||{}).textContent,
  ecrit:!!getUserData().rituals['2026-10-14']}));
ok(sa.srcs.filter(s=>/^err:/.test(s)&&/indisponible/.test(s)).length===3,'marché, agenda, fil : « indisponible » ('+sa.srcs.join(' | ')+')');
ok(sa.macro==='News majeure'&&/Calendrier Minotor/.test(sa.mb),'macro : repli sur le calendrier de Minotor (CPI du 14 octobre)');
ok(!sa.marche,'amplitude, retracement, volatilité, tendance, position : à régler à la main');
ok(sa.heure&&sa.clip&&sa.jour,'heure, clip size et jour restent automatiques (Discipline, carnets, séances)');
ok(!sa.ecrit,'ouvrir sans rien toucher n’écrit rien');
await shot('sansapi');
await p.keyboard.press('Escape');await p.waitForTimeout(100);

// ── 15. Mouvement réduit : rien ne bouge ──
mode='syn';
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');ouvrirRituel()});await p.waitForTimeout(100);
const calme=await p.evaluate(()=>{const t=document.querySelector('#eq .eq-t');return getComputedStyle(t).animationName+'|'+getComputedStyle(document.getElementById('eq')).animationName});
ok(/^none\|none$/.test(calme),'mouvement réduit : aucune animation ('+calme+')');
await p.evaluate(()=>{fermerRituel();document.documentElement.classList.remove('v2-calme')});

// ── 16. Beaucoup de comptes (empireGros : des dizaines de comptes actifs, aucun visé) : rien n'énumère tous les comptes ──
await empireGros(p);
await p.evaluate(()=>ouvrirRituel());await p.clock.runFor(500);await p.waitForTimeout(400);
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.src.agenda.e==='ok',null,{timeout:6000}).catch(()=>{});
const mesure=()=>p.evaluate(()=>{
  const A=getUserData().accounts,act=Object.keys(A).filter(n=>(A[n].state||'active')==='active'),noms=[...new Set(act.map(n=>nomDe(n)))];
  const compte=t=>noms.filter(nm=>new RegExp('(^|[^\\w#])'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\w#])').test(t)).length;
  const textes=[...document.querySelectorAll('#eq .eq-pq,#eq .eq-cv span,#eq .eq-av-tete,#eq .eq-av-b:not(.tes-comptes) li')].map(e=>e.textContent);
  const pire=textes.reduce((m,t)=>Math.max(m,compte(t)),0),quoi=textes.filter(t=>compte(t)>4).map(t=>t.slice(0,90));
  const av=document.getElementById('eq-avis-s').getBoundingClientRect().height;
  const cols=[...document.querySelectorAll('#eq .eq-av-col')].map(c=>Math.round(c.getBoundingClientRect().height));
  // Les rangées de tuiles (une grille par famille) : la hauteur naturelle de chaque tuile, sans l'étirement de la rangée.
  const T=[...document.querySelectorAll('#eq .eq-grille > .eq-t')],rangs={};
  T.forEach(t=>{const y=Math.round(t.getBoundingClientRect().top+document.getElementById('eq').scrollTop);(rangs[y]=rangs[y]||[]).push(t)});
  T.forEach(t=>t.style.alignSelf='start');
  const vides=Object.values(rangs).filter(L=>L.length>1).map(L=>{const h=L.map(t=>t.getBoundingClientRect().height);return Math.round(Math.max(...h)-Math.min(...h))});
  T.forEach(t=>t.style.alignSelf='');
  return {n:act.length,pire,quoi,av:Math.round(av),cols,vides,sh:document.getElementById('eq').scrollHeight,lignes:document.querySelectorAll('#eq .eq-av-b.tes-comptes li').length,
    haut:Math.round(document.getElementById('eq-haut-s').getBoundingClientRect().height),cps:Math.max(...[...document.querySelectorAll('#eq .eq-t .eq-cps')].map(c=>c.querySelectorAll('.eq-cp').length)),
    bt:(document.querySelector('#eq .eq-av-plus')||{}).textContent||'',rows:document.querySelectorAll('#eq-t-clipsize .eq-cp').length,plus:(document.querySelector('#eq-t-clipsize .eq-cp-plusl')||{}).textContent||'',
    clip:(document.querySelector('#eq-t-clipsize .eq-pq')||{}).textContent,br:(document.querySelector('#eq-t-branche .eq-pq')||{}).textContent,heure:(document.querySelector('#eq-t-heure .eq-pq')||{}).textContent}});
let eg=await mesure();
ok(eg.n>20&&eg.pire<=4,eg.n+' comptes actifs : aucun texte ne nomme plus de quatre comptes (au plus '+eg.pire+')'+(eg.quoi.length?' : '+eg.quoi.join(' | '):''));
ok(/^Conseil : /.test(eg.clip)&&eg.clip.length<200&&/^Conseil : /.test(eg.br)&&eg.br.length<220,'clip et branche : une phrase courte par conseil (« '+eg.clip+' » ; « '+eg.br+' »)');
ok(/Pas d’horaire pour tes \d+ comptes/.test(eg.heure),'heure : « '+eg.heure.slice(0,80)+' »');
ok(eg.rows===3&&eg.cps===3&&/^\+ \d+ comptes/.test(eg.plus),'les lignes réglables : trois par tuile, puis « '+eg.plus+' »');
ok(mobile||eg.haut<560,'le haut reste compact : '+eg.haut+' px');
ok(eg.sh<(mobile?9800:4600),'avec '+eg.n+' comptes, la page reste compacte : '+eg.sh+' px');
ok(eg.lignes<=5&&/Voir compte par compte \(\d+\)/.test(eg.bt),'l’avis : '+eg.lignes+' lignes regroupées par conseil, puis « '+eg.bt+' »');
ok(mobile||eg.av<900,'l’avis reste court : '+eg.av+' px (colonnes '+eg.cols.join(' / ')+')');
ok(mobile||Math.max(...eg.cols)-Math.min(...eg.cols)<260,'les colonnes de l’avis ont des hauteurs comparables ('+eg.cols.join(' / ')+')');
ok(Math.max(0,...eg.vides)<=300,'pas de vide énorme dans une rangée de tuiles (écarts '+eg.vides.join(', ')+' px)');
await p.evaluate(()=>document.getElementById('eq-avis-s').scrollIntoView({block:'start'}));await p.waitForTimeout(100);await shot('empire_avis');
await p.click('#eq .eq-av-plus');await p.waitForTimeout(150);
const eg2=await p.evaluate(()=>({li:document.querySelectorAll('#eq .eq-av-b.tes-comptes li').length,h:Math.round(document.getElementById('eq-avis-s').getBoundingClientRect().height),bt:document.querySelector('#eq .eq-av-plus').textContent}));
ok(eg2.li===eg.n&&(mobile||eg2.h<1100)&&/Regrouper par conseil/.test(eg2.bt),'« Voir compte par compte » : les '+eg2.li+' comptes, dans une liste qui défile ('+eg2.h+' px)');
await p.click('#eq .eq-av-plus');await p.waitForTimeout(120);
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);await p.waitForTimeout(80);
const hh2=await p.evaluate(()=>document.getElementById('eq').scrollHeight);
for(let y=0,i=0;y<hh2&&i<10;y+=H-120,i++){await p.evaluate(y=>document.getElementById('eq').scrollTop=y,y);await p.waitForTimeout(80);await shot('empire_'+i)}
console.log('      (hauteur de la page de l’équation avec '+eg.n+' comptes : '+eg.sh+' px)');
await p.evaluate(()=>fermerRituel());

ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
