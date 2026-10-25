// Statistiques (outils/stats/), refaites pour l'ergonomie : l'essentiel en quatre chiffres clés (le pupitre),
// le mot du coach (À faire / À garder), puis cinq rubriques en onglets — une question chacune, sa réponse en
// une phrase, des blocs qui commencent par leur conclusion, le détail qui se déplie.
// Les statistiques du trader de prop firm se vérifient d'abord sur des données construites à la main
// (espérance, profit factor, équilibre, quartiles, recul et temps pour le rattraper, sur-trading, durées,
// taille après une perte, perte max du jour, horaires de la Discipline, règle de constance), puis à l'écran ;
// les seuils d'échantillon ; la période qui pilote tout et sa jumelle ; dédoublonnage des comptes linkés,
// heure de Paris ; le clavier ; rien de natif, aucun title, rien ne déborde, cibles de 40 px au doigt,
// mouvement réduit. Et le style d'Apple venu de main : le pupitre au verre du site et son mot géant (le seul de la
// page), l'anneau d'Activité de la réussite et des issues, les plaques sans liseré, lueur ni mot géant, aucune matière
// certificat, le vert et le rouge seulement pour un gain ou une perte (aucun texte vert sans chiffre, aucun point
// d'état, aucun liseré), les barres de Swift Charts sans cercle autour de la meilleure ni de la pire colonne.
//   node stats2.mjs [1440 900]   puis   node stats2.mjs 390 844   et   node stats2.mjs 360 740
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8447,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const cap=async(nom,sel)=>{
  if(sel){await p.evaluate(s=>{const e=document.querySelector(s);if(e)window.scrollTo(0,Math.max(0,e.getBoundingClientRect().top+scrollY-st2DockBas()-10))},sel);await p.waitForTimeout(350)}
  await p.screenshot({path:S+'shots/stats2_'+nom+'_'+W+'.png'});
};
const RUBS=['gain','argent','edge','quand','erreurs','comptes'];
// Les blocs attendus de chaque rubrique avec les données du test.
const BLOCS={gain:['st2-b-courbe','st2-b-recul','st2-b-regu','st2-semaine'],argent:['st2-b-renta','st2-b-poche','st2-b-payouts','st2-b-nature','st2-b-firmes-a'],edge:['st2-b-equation','st2-b-ls','st2-b-instr','st2-b-frais'],
  quand:['st2-b-horloge','st2-b-hor','st2-b-jours','st2-b-annonces'],
  erreurs:['st2-b-liste','st2-b-nb','st2-b-perte','st2-b-duree','st2-b-taille','st2-b-dll','st2-b-disc','st2-b-note','st2-b-paral'],
  comptes:['st2-b-issues','st2-b-const','st2-b-vie','st2-b-tailles','st2-b-firmes']};
await empireGros(p);
// Les données du test : des trades relevés en heure de Chicago, un groupe linké, un compte Live, une perte max
// du jour de 500 $ sur chaque compte, des horaires dans la Discipline (« Trader uniquement de 15:30 à 17:30 »).
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  try{localStorage.removeItem('jd-st2');localStorage.removeItem('jd-stats-mois')}catch(e){}
  const d=getUserData();
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  // L'argent réel de la période (la rubrique « Argent réel ») : deux dépenses et un payout dans les 30 derniers jours.
  d.accounting.expenses.push({id:'t-e1',date:j(20),propfirm:'Apex',account:'',price:167,comment:'Achat Apex 50K'},{id:'t-e2',date:j(9),propfirm:'Topstep',account:'',price:49,comment:'Reset Topstep'});
  d.accounting.payouts.push({id:'t-p1',date:j(4),propfirm:'Apex',account:'',amount:1200,brut:1333});
  let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const hms=x=>[Math.floor(x/3600),Math.floor(x%3600/60),x%60].map(v=>String(v).padStart(2,'0')).join(':');
  let nRev=0;
  const fab=(dates,pref,sym,nmin,nmax)=>{const tr=[];dates.forEach(dt=>{let t=8*3600+31*60;let px=21500;const n=nmin+Math.floor(rnd()*(nmax-nmin+1));let perdu=false;
    for(let i=0;i<n;i++){
      const rev=perdu&&rnd()<.45;if(rev)nRev++;
      t+=rev?10+Math.floor(rnd()*40):60+Math.floor(rnd()*600);
      if(i===n-1&&rnd()<.5)t=Math.max(t,10*3600+30*60+Math.floor(rnd()*3600));   // trades tardifs : 17:30-18:30 à Paris
      const sec=8+Math.floor(rnd()*400);const sens=rnd()<.55?'L':'S';const q=1+Math.floor(rnd()*4);
      const pts=(rnd()<.52?1:-1.3)*(1+Math.round(rnd()*14)/2);const ent=Math.round((px+(rnd()-.5)*30)*4)/4;const sor=sens==='L'?ent+pts:ent-pts;
      const brut=Math.round(pts*2*q*100)/100;perdu=brut<0;
      tr.push({id:pref+dt+'-'+i,sym,qty:q,sens,ent,sor,brut,date:dt,t0:hms(t),t1:hms(t+sec),sec});t+=sec;px+=(rnd()-.45)*12}});return tr};
  const jours=(k0,n,pas)=>{const l=[];let k=k0;while(l.length<n){const iso=j(k);const w=new Date(iso+'T12:00:00').getDay();if(w!==0&&w!==6)l.push(iso);k+=pas}return l};
  const dA=jours(1,25,1);
  const tA=fab(dA,'A','MNQZ6',3,9).concat(fab([j(40),j(45)],'A0','MNQZ6',4,6));
  const dB=jours(1,12,1);
  const tB=fab(dB,'B','MNQZ6',3,7);
  const tD=fab(jours(3,6,4),'D','MESZ6',3,6);
  const jrs=tr=>{const by={};tr.forEach(t=>{(by[t.date]=by[t.date]||[]).push(t)});return Object.keys(by).sort().map(dt=>Object.assign(emptyDay(),{date:dt,pl:Math.round(by[dt].reduce((a,t)=>a+t.brut-1.3*t.qty,0)*100)/100,status:'validated',validated:true,score:2+Math.floor(rnd()*8)}))};
  const mk=(f,ph,tr,live)=>({propFirm:f,size:50000,phase:ph,state:'active',displayName:f+' 50K',createdAt:j(60),live:!!live,dailyLoss:500,
    challenge:{target:3000,days:ph==='challenge'?jrs(tr):[],tv:ph==='challenge'?{frais:1.3,trades:tr,fraisJour:{}}:undefined},
    funded:{target:250,days:ph==='funded'?jrs(tr):[],tv:ph==='funded'?{frais:1.3,trades:tr,fraisJour:{}}:undefined}});
  d.accounts['ST-A-C']=mk('Apex','challenge',tA);
  d.accounts['ST-B-F']=mk('Topstep','funded',tB);
  d.accounts['ST-C-F']=mk('Topstep','funded',tB.map(t=>Object.assign({},t)));    // les mêmes trades, mêmes id
  d.accounts['ST-D-F']=mk('Take Profit Trader','funded',tD,true);                 // Live, seconde racine (MES)
  d.liens=[{id:'lkT',nom:'Duo',comptes:['ST-B-F','ST-C-F']}];
  d.tvFuseau='America/Chicago';
  ensureAccountingShape(d);ensureRiskShape(d);
  // Discipline : 6 jours avec un bilan, dont 3 parfaits ; des horaires de 15:30 à 17:30 pour tous les comptes.
  d.risk.regles=[{id:'r1',label:'Stop posé avant d’entrer',desc:'',accounts:[],jours:[]},{id:'r2',label:'Trader uniquement de 15:30 à 17:30',desc:'',accounts:[],jours:[]}];
  dA.slice(0,6).forEach((iso,i)=>{d.risk.days[iso]=i<3?{checks:{'rule:r1':true,'rule:r2':true},conclusion:'',verdict:'ok',vAuto:true}:{checks:{},conclusion:'Journée moyenne',verdict:'',vAuto:true}});
  window.__copies=tB.length;window.__rev=nRev;
  userDataCache=d;
  // Ouvrir une rubrique pour la mesurer : elle paraît tout de suite, ses entrées jouées. Le texte d'un morceau de HTML.
  window.__txt=h=>{const t=document.createElement('div');t.innerHTML=h;return t.textContent};
  window.__ouvrir=id=>{st2Onglet(id);document.querySelectorAll('#st2 .st2-pl').forEach(e=>e.classList.add('vu','fini'));document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})};
});
const allerStats=async()=>{await p.evaluate(()=>{window.scrollTo(0,0);switchView('stats')});await p.waitForTimeout(2800)};

// 0. Le moteur, sur des données construites à la main (rien ne dépend de l'écran).
const M=await p.evaluate(()=>{
  const R={}, pres=(a,b,e)=>a!=null&&Math.abs(a-b)<=(e||0.01);
  // L'edge : réussite, gains et pertes moyens, ratio, équilibre, profit factor, espérance, recul, séries, concentration.
  const E=st2Edge([100,-50,200,-100,0]);
  R.edge=E.n===5&&E.g===2&&E.p===2&&pres(E.net,150)&&pres(E.esper,30)&&pres(E.pf,2)&&pres(E.moyG,150)&&pres(E.moyP,75)&&pres(E.ratio,2)
    &&pres(E.taux,40)&&pres(E.tauxP,40)&&pres(E.seuil,100/3)&&pres(E.marge,40-100/3)&&pres(E.ratioEq,1.5)&&pres(E.dd,100)
    &&E.serieG===1&&E.serieP===1&&pres(E.top1,200/3)&&pres(E.top3,100)&&E.n80===2&&E.best===200&&E.pire===-100;
  R.ident=pres(E.taux/100*E.moyG-E.tauxP/100*E.moyP,E.esper);
  const E2=st2Edge([50,80]);R.sansPerte=E2.pf===Infinity&&E2.ratio===Infinity&&E2.seuil===0&&E2.marge===100;
  const E3=st2Edge([-20,-30]);R.sansGain=E3.pf===0&&E3.taux===0&&E3.ratio===null&&E3.seuil===null&&E3.esper===-25;
  // Les quartiles et l'écart-type (régularité des journées).
  const Q=st2Quart([1,2,3,4,5,6,7,8,9,10]);
  R.quart=pres(Q.q1,3.25)&&pres(Q.med,5.5)&&pres(Q.q3,7.75)&&pres(Q.moy,5.5)&&pres(Q.sd,3.0277,0.001)&&Q.min===1&&Q.max===10;
  // Le plus gros recul et le temps pour le rattraper.
  const J=l=>l.map((v,i)=>({iso:'2026-10-'+String(i+1).padStart(2,'0'),v}));
  const RA=st2Recul({J:J([100,-50,-80,40,200,-10])}), ra=RA.pire, RB=st2Recul({J:J([50,-100,20])}), rb=RB.pire, rc=st2Recul({J:J([-100,30])}).pire;
  R.reculRattrape=pres(ra.mt,130)&&ra.deI===0&&ra.basI===2&&ra.finI===4&&ra.descente===2&&ra.remontee===2&&ra.manque===0&&RA.sous===4&&pres(RA.fin,200);
  R.reculOuvert=pres(rb.mt,100)&&rb.finI===-1&&rb.remontee===null&&pres(rb.manque,80)&&RB.ouvert===rb;
  R.reculDebut=pres(rc.mt,100)&&rc.deI===-1&&pres(rc.manque,70)&&rc.descente===1;
  // Le sur-trading : le résultat d'une séance selon son nombre de trades (3 séances au moins par groupe).
  const T=[], seance=(k,n,v)=>{for(let i=0;i<n;i++)T.push({cle:'K',date:'2026-10-'+String(k).padStart(2,'0'),s0:1000+i*100,s1:1050+i*100,net:v,qty:1,sec:60})};
  [1,2,3].forEach(k=>seance(k,1,10));[4,5,6].forEach(k=>seance(k,5,-4));[7,8].forEach(k=>seance(k,12,1));
  const Dt={T};Dt.mq=st2Marquer(T);
  const SV=st2Surtrading(Dt), g=l=>SV.G.find(o=>o.lib===l)||{};
  R.surtrading=SV.n===8&&g('1 trade').n===3&&pres(g('1 trade').esper,10)&&g('4 à 6 trades').n===3&&pres(g('4 à 6 trades').esper,-20)
    &&g('Plus de 10 trades').n===2&&pres(g('Plus de 10 trades').esper,12)&&SV.ok.length===2&&SV.best===g('1 trade')&&SV.pire===g('4 à 6 trades')
    &&pres(SV.moy,5.25)&&SV.med===5&&!SV.G.some(o=>o.lib==='2 à 3 trades');
  R.rang=T.filter(t=>t.date==='2026-10-07').map(t=>t.rang).join(',')==='1,2,3,4,5,6,7,8,9,10,11,12';
  // Les durées : un gagnant face à un perdant (médianes), l'espérance selon la durée.
  const Du=st2Durees({T:[30,60,90].map(sec=>({net:10,sec})).concat([120,240,360,480].map(sec=>({net:-10,sec})),[{net:0,sec:10}])}), b=l=>Du.B.find(o=>o.lib===l)||{};
  R.durees=Du.g===3&&Du.p===4&&Du.mg===60&&Du.mp===300&&pres(Du.ratio,5)&&b('Moins d’1 min').n===2&&b('1 à 5 min').n===4&&b('5 à 15 min').n===2&&!Du.B.some(o=>o.lib==='Plus de 15 min');
  // La taille, et la taille qui grossit juste après une perte (dans la même séance).
  const T3=[{cle:'X',date:'2026-10-01',s0:100,s1:150,qty:1,net:-10},{cle:'X',date:'2026-10-01',s0:400,s1:450,qty:3,net:-30},{cle:'X',date:'2026-10-01',s0:700,s1:750,qty:1,net:5},
    {cle:'X',date:'2026-10-01',s0:900,s1:950,qty:2,net:8},{cle:'X',date:'2026-10-02',s0:100,s1:150,qty:2,net:-5},{cle:'X',date:'2026-10-02',s0:400,s1:450,qty:2,net:3}];
  const Dz={T:T3};Dz.mq=st2Marquer(T3);
  const TG=st2Tailles(Dz), tg=l=>TG.G.find(o=>o.lib===l)||{};
  R.tailles=TG.apres===3&&TG.gros.length===1&&TG.gros[0].qty===3&&pres(TG.oG.net,-30)&&tg('1 contrat').n===2&&pres(tg('1 contrat').net,-5)
    &&tg('2 contrats').n===3&&pres(tg('2 contrats').net,6)&&tg('3 contrats').n===1&&TG.med===2;
  // La perte max du jour : la part de la limite prise au pire point réalisé de la séance ; 80 % frôlée, 100 % dépassée.
  const Dd={B:{de:'2026-10-01',a:'2026-10-31'},auj:'2026-10-13',
    data:{accounts:{L1:{propFirm:'Apex',size:50000,dailyLoss:500,phase:'challenge',challenge:{days:[{date:'2026-10-05',pl:-450},{date:'2026-10-06',pl:-100},{date:'2026-10-07',pl:200},{date:'2026-10-08',pl:0},{date:'2026-09-20',pl:-600},{date:'2026-10-20',pl:-700}]},funded:{days:[]}},
      L2:{propFirm:'Apex',size:50000,phase:'challenge',challenge:{days:[{date:'2026-10-05',pl:-900}]},funded:{days:[]}}}},
    Tc:[{cle:'L1',date:'2026-10-06',s0:100,net:-300},{cle:'L1',date:'2026-10-06',s0:300,net:420},{cle:'L1',date:'2026-10-06',s0:200,net:-220}]};
  const DL=st2Dll(Dd);
  R.dll=DL.comptes===1&&DL.L.length===3&&DL.proche.length===1&&DL.proche[0].iso==='2026-10-05'&&pres(DL.proche[0].u,.9)&&!DL.proche[0].intra
    &&DL.dep.length===1&&DL.dep[0].iso==='2026-10-06'&&DL.dep[0].intra&&pres(DL.dep[0].bas,-520)&&pres(DL.dep[0].u,1.04)&&DL.pire===DL.dep[0];
  // La règle de constance lue dans le comparateur : constance d'une évaluation, cohérence d'un financé, « pas de règle ».
  const A0={propFirm:'Alpha Futures',size:50000,phase:'challenge',state:'active',cpf:{f:'alpha',p:'advanced',t:50000,type:'eval'}};
  const r1=st2RegleConstance(A0,'challenge'), r2=st2RegleConstance({propFirm:'Apex',size:50000,cpf:{f:'apex',p:'intraday',t:50000,type:'eval'}},'challenge'),
    r3=st2RegleConstance({propFirm:'Alpha Futures',size:50000,cpf:{f:'alpha',p:'zero',t:50000,type:'fin'}},'funded'), r4=st2RegleConstance({propFirm:'Topstep',size:50000},'challenge');
  R.regle=!!r1&&r1.v===40&&/Alpha/.test(r1.firme)&&!!r2&&r2.aucune===true&&!!r3&&r3.v===40&&r4===null;
  R.regleTxt=JSON.stringify([r1,r2,r3,r4]);
  const jr=l=>l.map(x=>Object.assign({date:x[0],pl:x[1]},x[2]?{payout:x[2]}:{}));
  const Dc={auj:'2026-10-13',data:{accounts:{
    K1:Object.assign({},A0,{challenge:{days:jr([['2026-10-01',100],['2026-10-02',300],['2026-10-03',-50]])},funded:{days:[]}}),
    K2:{propFirm:'Apex',size:50000,phase:'challenge',state:'active',cpf:{f:'apex',p:'intraday',t:50000,type:'eval'},challenge:{days:jr([['2026-10-01',100],['2026-10-02',120]])},funded:{days:[]}},
    K3:{propFirm:'Topstep',size:50000,phase:'challenge',state:'active',challenge:{days:jr([['2026-10-01',200],['2026-10-02',400],['2026-10-05',400]])},funded:{days:[]}},
    K4:{propFirm:'Topstep',size:50000,phase:'funded',state:'active',challenge:{days:[]},funded:{days:jr([['2026-10-01',900,500],['2026-10-06',100],['2026-10-07',150]])}},
    K5:{propFirm:'Topstep',size:50000,phase:'challenge',state:'blown',challenge:{days:jr([['2026-10-01',100],['2026-10-02',300]])},funded:{days:[]}},
    K6:{propFirm:'Topstep',size:50000,phase:'challenge',state:'active',challenge:{days:jr([['2026-10-01',500]])},funded:{days:[]}},
    K7:{propFirm:'Topstep',size:50000,phase:'challenge',state:'active',challenge:{days:jr([['2026-10-01',100],['2026-10-02',-300]])},funded:{days:[]}},
    K8:{propFirm:'Alpha Futures',size:50000,phase:'funded',state:'active',cpf:{f:'alpha',p:'zero',t:50000,type:'fin'},challenge:{days:[]},funded:{days:jr([['2026-10-01',300],['2026-10-02',100],['2026-10-03',100]])}}}}};
  const C=st2Constance(Dc), c=k=>C.find(o=>o.cle===k)||{};
  R.constance=C.map(o=>o.cle).join(',')==='K1,K8,K4,K2,K3'&&pres(c('K1').part,300/350*100)&&c('K1').dessus&&pres(c('K1').besoin,750)
    &&pres(c('K2').part,120/220*100)&&!c('K2').dessus&&c('K2').regle.aucune&&pres(c('K3').part,40)&&c('K3').regle===null&&!c('K3').dessus
    &&pres(c('K4').part,60)&&c('K4').depuis==='2026-10-01'&&c('K4').n===2&&c('K8').dessus&&pres(c('K8').part,60);
  R.constanceTxt=C.map(o=>o.cle+':'+Math.round(o.part)+(o.dessus?'!':'')).join(' ');
  // Les seuils d'échantillon : « à confirmer » sous 30 trades, 20 journées ou séances.
  R.ech=/à confirmer/.test(st2EchHTML(29,'trade'))&&st2EchHTML(30,'trade')===''&&/à confirmer/.test(st2EchHTML(19,'journée'))&&st2EchHTML(20,'journée')===''
    &&/à confirmer/.test(st2EchHTML(19,'séance'))&&st2EchHTML(20,'séance')===''&&ST2_SEUIL.trade.join()==='10,30'&&ST2_SEUIL.journee.join()==='5,20';
  // Le verdict d'une rubrique sous son seuil : l'edge ne se juge pas sur 5 trades.
  const T5=[10,-5,8,-12,3].map((v,i)=>({net:v})), D5={B:{sur:'sur les 30 derniers jours',code:'30j'},T:T5,ET:st2Edge(T5.map(t=>t.net)),EJ:st2Edge([4]),J:[{v:4}],cts:{fuites:[],forces:[],pistes:[],tous:[]}};
  const V5=st2RubVerdict(D5,'edge');
  R.verdictSeuil=V5.ton==='vide'&&/Trop peu de trades/.test(V5.rep)&&V5.court==='trop tôt pour juger';
  return R});
ok(M.edge,'edge : réussite 40 %, gain / perte moyens 150 / 75, ratio 2, équilibre 33 %, profit factor 2, espérance 30, recul 100, concentration');
ok(M.ident,'l’équation se tient : réussite × gain moyen − échec × perte moyenne = espérance');
ok(M.sansPerte&&M.sansGain,'sans perte : profit factor ∞, équilibre 0 % ; sans gain : profit factor 0');
ok(M.quart,'régularité : Q1 3,25 · médiane 5,5 · Q3 7,75 · écart-type 3,03 sur 1…10');
ok(M.reculRattrape,'plus gros recul : 130 du 1er au 3e jour, rattrapé en 2 journées, 4 journées sous le sommet');
ok(M.reculOuvert&&M.reculDebut,'recul pas encore rattrapé (il reste 80) ; recul dès le début de la période (il reste 70)');
ok(M.surtrading&&M.rang,'sur-trading : 1 trade +10 / séance, 4 à 6 trades −20, plus de 10 trades trop peu (2 séances), 5,25 trades en moyenne ; rang 1…12');
ok(M.durees,'durées : médiane 1 min pour un gagnant, 5 min pour un perdant (×5), trades rangés par durée');
ok(M.tailles,'taille : 3 trades pris après une perte, 1 plus gros (−$30), résultat par nombre de contrats');
ok(M.dll,'perte max du jour : 90 % frôlée (résultat), 104 % dépassée au pire point de la séance, hors période et à venir ignorés');
ok(M.regle,'règle de constance du comparateur : 40 % (évaluation), 40 % (cohérence du financé), aucune chez Apex intraday, inconnue sans formule'+(M.regle?'':' : '+M.regleTxt));
ok(M.constance,'constance : comptes au-dessus de leur règle d’abord, financé depuis son dernier payout, cramé / une seule journée / en perte exclus ('+M.constanceTxt+')');
ok(M.ech,'seuils d’échantillon : « à confirmer » sous 30 trades, 20 journées ou séances ; conclusion dès 10 trades, 5 journées');
ok(M.verdictSeuil,'l’edge ne se juge pas sous 10 trades : « trop tôt pour juger », ton neutre (ni vert, ni rouge, ni l’orange de l’équilibre)');

await allerStats();

// 1. Les retraits, rien de natif
ok(await p.evaluate(()=>!document.querySelector('#stats-mv,#stats-cst,#stats-mur,#stats-host,.mur-c,.cst,#mv-c,#st2-profil')&&!/Monte Carlo|chances de passer|Ton profil|radar/i.test(document.getElementById('st2').innerText)),'multivers, constellation, mur, profil, Monte Carlo : absents');
ok(await p.evaluate(()=>!document.querySelector('#view-stats canvas,#view-stats textarea,#view-stats input,#view-stats select,#view-stats [title]')),'aucun canvas, champ natif, select ni title dans la vue');
ok(await p.evaluate(()=>['mvHTML','cstHTML','murHTML','autopsieOuvrir','statsMoisSet','E2Txt'].every(f=>typeof window[f]==='undefined')),'fonctions retirées (mvHTML, cstHTML, murHTML, autopsieOuvrir, statsMoisSet)');

// 2. L'organisation : la barre (période et sommaire), l'essentiel, le mot du coach, la carte des séances, puis les cinq
// rubriques l'une sous l'autre (une seule page qui défile : plus d'onglets ni de flèches).
const org=await p.evaluate(()=>{const h=document.getElementById('st2');
  return {casse:h.getAttribute('data-casse'),enf:[...h.children].map(e=>e.id||e.className.split(' ')[0]),h1:document.querySelectorAll('#view-stats h1').length,
    rubs:[...h.querySelectorAll(':scope>section.st2-rubq')].map(s=>s.id),onglets:h.querySelectorAll('[role=tab]:not(.a2-rail [role=tab]),[role=tabpanel],#st2-rub,.st2-rub-pied').length,
    h2:[...document.querySelectorAll('#st2 section')].every(s=>{const t=document.getElementById(s.getAttribute('aria-labelledby'));return t&&t.tagName==='H2'})}});
const ORDRE='st2-dock,st2-verdict,st2-faire,st2-carte,'+RUBS.map(r=>'st2-'+r).join();
ok(org.casse==='non'&&[ORDRE,'st2-tete,'+ORDRE].includes(org.enf.join()),'dans l’ordre : la barre, l’essentiel, le mot du coach, la carte des séances, les six rubriques ('+org.enf.join(', ')+')');
ok(org.rubs.join()===RUBS.map(r=>'st2-'+r).join()&&org.onglets===0,'les six rubriques dans la page, l’une sous l’autre : ni onglet, ni panneau, ni flèche');
ok(org.h1===1&&org.h2,'un seul h1, chaque section a son h2');
// Les plaques au style Apple : ni liseré du haut, ni lueur, ni sol, ni mot géant (un seul mot géant : celui du pupitre).
ok(await p.evaluate(()=>{const P=[...document.querySelectorAll('#st2 .st2-pl,#st2 .st2-bloc,#st2 .st2-ct')];
  return P.length>0&&!document.querySelector('#st2 .st2-pl-dec,#st2 .st2-pl .mot,#st2 .st2-s-fond,#st2 .st2-s-live')&&document.querySelectorAll('#st2 .st2-s-mot').length===1
    &&P.every(s=>['::before','::after'].every(ps=>{const b=getComputedStyle(s,ps);return b.content==='none'||b.display==='none'}))}),'plaques, blocs et cartes au style Apple : ni liseré, ni lueur, ni mot géant (un seul, celui du pupitre)');

// 3. Le sommaire (dans la barre collée) : un bouton par partie de la page, la réponse d'une rubrique dans son libellé
// accessible (sans point de couleur : le vert ne dit qu'un gain), le pouce gris sous la partie qu'on lit.
const SOMM=['verdict','carte'].concat(RUBS);
const tabs=await p.evaluate(()=>{const D=window._st2D, l=[...document.querySelectorAll('#st2 .st2-nav [data-nav]')];
  return {n:l.length,ids:l.map(b=>b.getAttribute('data-nav')).join(),txt:l.map(b=>(b.querySelector('.st2-nav-l')||b).textContent.trim()).join('|'),
    on:l.filter(b=>b.classList.contains('on')).map(b=>b.getAttribute('data-nav')).join(),cur:l.filter(b=>b.getAttribute('aria-current')==='true').length,
    ctrl:l.every(b=>!!document.getElementById(b.getAttribute('aria-controls'))),bouton:l.every(b=>b.tagName==='BUTTON'&&!b.hasAttribute('role')&&b.tabIndex===0),
    lab:l.map(b=>b.getAttribute('aria-label')),
    labOk:l.every(b=>{const id=b.getAttribute('data-nav'),R=st2RubDe(id);if(!R)return !!b.getAttribute('aria-label');return b.getAttribute('aria-label')===R.tab+' : '+st2RubVerdict(D,id).court}),
    sansPt:!document.querySelector('#st2 .st2-nav .st2-nav-pt')&&l.every(b=>[b,...b.querySelectorAll('*')].every(e=>{const c=getComputedStyle(e);
      return ![c.backgroundColor,c.color].some(x=>/rgb\((48, 209, 88|255, 69, 58|255, 159, 67)\)/.test(x))}))}});
ok(tabs.n===8&&tabs.ids===SOMM.join(),'le sommaire : '+tabs.txt);
ok(tabs.on==='verdict'&&tabs.cur===1&&tabs.ctrl&&tabs.bouton,'des boutons simples (ni tablist ni onglet), chacun relié à sa partie ; « L’essentiel » en haut de page');
ok(tabs.labOk&&tabs.sansPt,'chaque rubrique dit sa réponse dans son libellé accessible, sans point de couleur ('+tabs.lab.slice(2).join(' · ')+')');
const pil=await p.evaluate(()=>{const on=document.querySelector('#st2 .st2-nav button.on'),pl=document.querySelector('#st2 .st2-nav-pil');const m=(pl.style.transform||'').match(/translateX\(([-\d.]+)px\)/);
  return !!on&&!!m&&Math.abs(+m[1]-on.offsetLeft)<1.5&&Math.abs(parseFloat(pl.style.width)-on.offsetWidth)<1.5});
ok(pil,'le pouce se pose sous la partie lue');

// 4. L'essentiel : quatre chiffres clés lisibles en cinq secondes, chacun avec sa phrase et son écart.
await cap('essentiel','#st2-verdict');
const ks=await p.evaluate(()=>{const D=window._st2D, v=document.getElementById('st2-verdict'), E=D.ET, E0=D.ET0;
  const cel=[...v.querySelectorAll('dl.st2-ks4>.st2-k')];
  const b=c=>{const x=c.querySelector('dd b');return x?x.textContent.trim():''};
  return {lab:cel.map(c=>c.querySelector('dt').textContent.trim()),val:cel.map(b),lec:cel.map(c=>(c.querySelector('.st2-k-l')||{}).textContent||''),
    dl:cel.map(c=>(c.querySelector('.st2-dl')||{}).textContent||''),eq:(cel[2]&&cel[2].querySelector('dd small')||{}).textContent||'',
    att:[st2M(E.esper,true),st2Pf(E.pf),st2Pct(E.taux),st2M(-D.EJ.dd)],seuil:'équilibre '+st2Pct(E.seuil),avant:'avant '+st2M(E0.esper,true),
    n:E.n,esper:E.esper,pf:E.pf,lecAtt:(E.esper<0?'Un trade te coûte '+st2M(-E.esper):'Un trade te rapporte '+st2M(E.esper))+' en moyenne, sur '+E.n+' trades.'}});
ok(ks.lab.join('|')==='Espérance par trade|Profit factor|Trades gagnants|Plus gros recul','quatre chiffres clés : '+ks.lab.join(' · '));
ok(JSON.stringify(ks.val)===JSON.stringify(ks.att)&&ks.eq.replace(/\s/g,' ')===ks.seuil.replace(/\s/g,' '),'leurs valeurs suivent le moteur : '+ks.val.join(' · ')+' ('+ks.eq+')');
ok(ks.lec.every(t=>t.trim().length>12)&&ks.lec[0].replace(/\s/g,' ')===ks.lecAtt.replace(/\s/g,' '),'chacun a sa phrase : « '+ks.lec[0]+' »');
ok(/Pour 1 \$ perdu, tu (ne gagnes que|gagnes) \$\d/.test(ks.lec[1])&&/(point|équilibre)/.test(ks.lec[2])&&/(rattrap|reprendre|Aucun recul)/.test(ks.lec[3]),'profit factor en dollars, réussite face à l’équilibre, recul et temps pour le rattraper');
ok(ks.dl.every(t=>/(▲|▼|= stable|nouveau|trop court|—)/.test(t))&&ks.dl[0].replace(/\s/g,' ').includes(ks.avant.replace(/\s/g,' ')),'chaque chiffre se compare à la période jumelle ('+ks.dl[0].trim()+')');
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2-verdict .st2-k i.st2-up')].every(i=>/^▲/.test(i.textContent)||/^▼/.test(i.textContent))&&[...document.querySelectorAll('#st2-verdict .st2-k i')].every(i=>!/(▲|▼)/.test(i.textContent)||/st2-(up|dn)/.test(i.className))),'les flèches portent la couleur du « mieux » (vert) ou du « moins bien » (rouge)');
// Le pupitre : le net, son écart, sa phrase, la courbe et le code-barres.
const pu=await p.evaluate(()=>{const v=document.getElementById('st2-verdict'),D=window._st2D,E=D.EJ,E0=D.EJ0,Sr=D._sr;
  const net=v.querySelector('.st2-net'),chip=v.querySelector('.st2-s-cmp'),c=getComputedStyle(net).color;
  const cb=[...v.querySelectorAll('.st2-cb i')],tr=cb.filter(i=>/\b(g|p|z)\b/.test(i.className));
  const an=v.querySelector('.st2-k-an.ap-an'), arcs=an?[...an.querySelectorAll('circle.ap-an-v')]:[], Et=D.T.length?D.ET:D.EJ;
  return {salle:v.classList.contains('st2-salle'),decor:!!v.querySelector('.st2-s-fond,.st2-s-live,.sol,.halo,.rayon'),
    anneau:!!an&&!an.querySelector('line')&&arcs.length===[Et.g,Et.p,Et.n-Et.g-Et.p].filter(x=>x>0).length&&arcs.every(a=>/ap-t-(pos|neg|ora)/.test(a.getAttribute('class'))),
    parts:arcs.map(a=>(a.getAttribute('class').match(/ap-t-(\w+)/)||[])[1]).join('+'),
    mot:(v.querySelector('.st2-s-mot')||{}).textContent,net:+net.dataset.v,E:E.net,coul:c,
    chip:chip?chip.textContent:'',chipCl:chip?chip.className:'',d:E.net-E0.net,attendu:ST2_F.usd(E.net-E0.net),
    verdict:(v.querySelector('h2.st2-ve-v')||{}).textContent,
    cols:Sr.cols.length,cb:cb.length,tr:tr.length,jours:Sr.cols.filter(o=>o.n>0).length,J:D.J.length,
    ligne:!!v.querySelector('.st2-sc svg path.ligne'),gh:!!v.querySelector('.st2-sc svg path.gh'),J0:(D.J0||[]).length}});
ok(pu.salle&&!pu.decor&&pu.mot==='30 jours','pupitre au style Apple : le verre du site et le mot de la période « '+pu.mot+' », ni sol, ni halo, ni faisceau, ni point « en direct »');
ok(pu.anneau,'trades gagnants : l’anneau d’Activité, en parts pleines ('+pu.parts+'), sans cran');
ok(Math.abs(pu.net-pu.E)<0.005&&(pu.E>0?/48, 209, 88/.test(pu.coul):pu.E<0?/255, 69, 58/.test(pu.coul):/255, 182, 107/.test(pu.coul)),'net du pupitre = D.EJ.net ('+pu.net+'), en '+(pu.E>0?'vert':pu.E<0?'rouge':'orange'));
ok(pu.chip.includes(pu.attendu)&&(Math.abs(pu.d)<50||(pu.d>0?/mieux/:/moins/).test(pu.chipCl))&&/(▲|▼)/.test(pu.chip),'écart à la jumelle : '+pu.chip.trim());
ok(/^Tu (progresses|recules|tiens ton niveau)\.$/.test(pu.verdict)||/Première|trop courte/.test(pu.verdict),'la phrase du verdict : « '+pu.verdict+' »');
ok(pu.cb===pu.cols&&pu.tr===pu.jours&&pu.jours===pu.J&&pu.ligne&&(pu.J0?pu.gh:!pu.gh),'code-barres ('+pu.cb+' colonnes, '+pu.tr+' journées), courbe du cumul et fantôme de la période d’avant');
if(W>640){
  const lien=await p.evaluate(async()=>{const v=document.getElementById('st2-verdict');v.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,250));
    const b=[...v.querySelectorAll('.st2-cb i[data-iso]')].filter(i=>/\b(g|p)\b/.test(i.className)).pop();const k=b.getAttribute('data-iso');
    b.dispatchEvent(new PointerEvent('pointerenter',{bubbles:false,pointerType:'mouse'}));await new Promise(r=>setTimeout(r,80));
    const pt=v.querySelector('.st2-sc-pt[data-iso="'+k+'"]');const r={k,pt:!!pt&&pt.classList.contains('lie'),on:v.classList.contains('lie-on')};
    b.dispatchEvent(new PointerEvent('pointerleave',{bubbles:false,pointerType:'mouse'}));await new Promise(r=>setTimeout(r,50));
    r.apres=!v.classList.contains('lie-on');return r});
  ok(lien.pt&&lien.on&&lien.apres,'une barre survolée allume son jour sur la courbe ('+lien.k+'), puis s’éteint');
  const vz=await p.evaluate(()=>{const r=document.querySelector('#st2-verdict .st2-sc').getBoundingClientRect();return {x:r.left+r.width*.6,y:r.top+r.height/2}});
  await p.mouse.move(vz.x,vz.y);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>{const t=document.querySelector('#st2-tt.on');return !!t&&/Cumul/.test(t.textContent)&&/\d{4}/.test(t.textContent)}),'viseur du pupitre : « Cumul » et une date');
  await p.mouse.move(2,H-2);await p.waitForTimeout(100);
}

// 5. Le mot du coach : ce qu'il faut faire à la prochaine séance, ce qu'il faut garder.
const co=await p.evaluate(()=>{const D=window._st2D, f=D.cts.fuites[0], fo=D.cts.forces[0], s=document.getElementById('st2-faire');
  const fa=s.querySelector('.st2-ct.faire'), ga=s.querySelector('.st2-ct.force');
  return {n:s.querySelectorAll('.st2-faire-g>.st2-ct').length,action:f&&f.action,regle:f&&f.regle,txt:fa?fa.textContent:'',
    src:!!fa.querySelector('.st2-ct-src'),or:fa.querySelectorAll('.st2-or').length,lien:!!fa.querySelector('[data-rub="erreurs"][data-aller="st2-b-liste"]'),
    garde:ga?ga.textContent:'',force:fo&&fo.titre,cts:D.cts.tous.map(c=>c.id+':'+c.type).join(' ')}});
console.log('constats :',co.cts);
ok(co.n===2,'deux cartes : « À faire à ta prochaine séance » et « À garder »');
ok(!!co.action&&co.txt.includes(co.action)&&(!co.regle||co.txt.includes(co.regle))&&co.src,'« À faire » : le geste qui vise la fuite n°1 (« '+co.action+' »), sa règle et d’où il vient');
ok(co.or===(co.regle?1:0)&&co.lien,'une seule action dorée (Ajouter à ma Discipline) et un lien vers toutes les erreurs');
ok(!co.force||co.garde.includes(co.force),'« À garder » : la force n°1'+(co.force?' (« '+co.force+' »)':''));
// Le gros chiffre d'un constat dit la même chose que son titre ; un seul vocabulaire.
const coh=await p.evaluate(()=>{const bad=[];const m=x=>{const r=String(x).match(/\$[\d,.]+/);return r?r[0]:null};
  window._st2D.cts.tous.forEach(c=>{const t=m(c.titre);if(!c.fig){if(c.impact)bad.push(c.id+' sans chiffre');return}const f=m(c.fig.v);if(t&&f&&t!==f)bad.push(c.id+' : '+t+' ≠ '+f)});
  const seuils=window._st2D.cts.tous.filter(c=>(c.seuil&&c.n<c.seuil)||c.fiable!==(c.n>=30)).map(c=>c.id+' '+c.n+'/'+c.seuil);
  return {bad,seuils,disc:/jours disciplinés/i.test(document.getElementById('st2').innerText+' '+ST2_TIPS.join(' '))}});
ok(!coh.bad.length,'chaque constat : titre et gros chiffre disent la même chose'+(coh.bad.length?' : '+coh.bad.join(' | '):''));
ok(!coh.seuils.length,'chaque constat respecte son échantillon minimal ; « solide » à 30 cas, « à confirmer » en dessous'+(coh.seuils.length?' : '+coh.seuils.join(' | '):''));
ok(!coh.disc,'« journées parfaites », jamais « jours disciplinés »');
await cap('coach','#st2-faire');

// 6. Le sommaire au clavier et au défilement : Tab passe d'un bouton à l'autre, Entrée amène la partie sous la barre ;
// le pouce suit la lecture.
const posee=async()=>{await p.waitForTimeout(500);for(let i=0,y0=-1;i<24;i++){const y=await p.evaluate(()=>scrollY);if(y===y0)break;y0=y;await p.waitForTimeout(250)}};
const navOn=()=>p.evaluate(()=>[...document.querySelectorAll('#st2 .st2-nav [data-nav].on')].map(b=>b.getAttribute('data-nav')).join());
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('#st2 .st2-nav [data-nav="carte"]').focus({preventScroll:true})});
await p.keyboard.press('Tab');await p.waitForTimeout(60);
await p.keyboard.press('Tab');await p.waitForTimeout(60);
await p.keyboard.press('Tab');await p.waitForTimeout(60);
const k1=await p.evaluate(()=>(document.activeElement||{}).getAttribute&&document.activeElement.getAttribute('data-nav'));
ok(k1==='edge','Tab passe d’un bouton du sommaire au suivant (« Edge »)');
await p.keyboard.press('Enter');await posee();
const k2=await p.evaluate(()=>{const s=document.getElementById('st2-edge');return {top:st2DocY(s)-scrollY,bas:st2DockBas(),f:document.activeElement&&document.activeElement.getAttribute('data-nav')}});
ok(k2.top>=k2.bas&&k2.top<=k2.bas+40&&(await navOn())==='edge'&&k2.f==='edge','Entrée amène « Où est mon edge ? » sous la barre, le pouce s’y pose, le focus reste au sommaire');
await p.evaluate(()=>{const s=document.getElementById('st2-erreurs');window.scrollTo(0,st2DocY(s)-st2DockBas()+20)});await p.waitForTimeout(500);
ok((await navOn())==='erreurs','en défilant, le pouce suit la partie lue (« Erreurs »)');
await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(500);
ok((await navOn())==='comptes','en bas de la page : « Comptes »');
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(500);
ok((await navOn())==='verdict','en haut : « L’essentiel »');

// 7. Chaque rubrique : sa question, sa réponse en une phrase, ses blocs qui commencent par leur conclusion.
const st2RubDeT=await p.evaluate(()=>{const o={};ST2_RUBS.forEach(r=>{o[r.id]=r.tab});return o});
for(const id of RUBS){
  await p.evaluate(id=>window.__ouvrir(id),id);await p.waitForTimeout(250);
  const r=await p.evaluate(id=>{const s=document.getElementById('st2-'+id), R=st2RubDe(id), D=window._st2D, V=st2RubVerdict(D,id);
    const blocs=[...s.querySelectorAll('.st2-bloc')];
    return {ok:!!s,h2:(s.querySelector('h2')||{}).textContent,q:R.q,sur:(s.querySelector('.st2-pl-sur')||{}).textContent||'',
      rep:(s.querySelector('p.st2-rep')||{}).textContent||'',repAtt:window.__txt(V.rep),
      ids:blocs.map(b=>b.id),
      sansConclusion:blocs.filter(b=>{const k=[...b.children];return !(k[0]&&k[0].classList.contains('st2-bl-h')&&k[1]&&k[1].matches('p.st2-lec')&&k[1].textContent.trim().length>15)}).map(b=>b.id),
      h3:blocs.every(b=>b.querySelector('.st2-bl-h h3')),
      pied:s.querySelectorAll('.st2-rub-pied,.st2-rp').length,
      rails:[...s.querySelectorAll('.a2-rail')].every(x=>x.getAttribute('role')==='tablist'&&[...x.querySelectorAll('[role=tab]')].every(b=>b.hasAttribute('aria-selected'))),
      dets:[...s.querySelectorAll('[data-det]')].every(b=>b.hasAttribute('aria-expanded')&&document.getElementById(b.getAttribute('aria-controls')))}},id);
  ok(r.ok&&r.h2===r.q&&r.sur===st2RubDeT[id],'« '+r.q+' » : sa question en titre, son nom au-dessus ('+r.sur+')');
  ok(r.rep.length>12&&r.rep.replace(/\s/g,' ')===r.repAtt.replace(/\s/g,' '),'sa réponse en une phrase : « '+r.rep+' »');
  const manque=BLOCS[id].filter(b=>!r.ids.includes(b));
  ok(!manque.length&&r.h3,'ses blocs : '+r.ids.map(x=>x.replace(/^st2-(b-)?/,'')).join(', ')+(manque.length?' — manquent : '+manque.join(', '):''));
  ok(!r.sansConclusion.length,'chaque bloc commence par sa conclusion en une phrase'+(r.sansConclusion.length?' : '+r.sansConclusion.join(', '):''));
  ok(!r.pied&&r.rails&&r.dets,'plus de flèches vers les rubriques voisines, rails en tablist, détails reliés (aria-expanded, aria-controls)');
  await cap('rub_'+id,'#st2-'+id);
}

// 8. Les statistiques à l'écran suivent le moteur.
await p.evaluate(()=>window.__ouvrir('gain'));await p.waitForTimeout(200);
const vg=await p.evaluate(()=>{const D=window._st2D, Q=st2Quart(D.J.map(j=>j.v)), R=st2Recul(D), P=R.pire, s=document.getElementById('st2-gain');
  const k=[...s.querySelectorAll('.st2-rub-ks>.st2-k')].map(c=>c.querySelector('dd').textContent.trim());
  const regu=s.querySelector('#st2-b-regu p.st2-lec').textContent, rec=s.querySelector('#st2-b-recul p.st2-lec').textContent;
  return {k,att:[String(D.EJ.g)+'sur '+D.EJ.n,st2M(D.EJ.esper,true)],regu,q:[st2M(Q.q1,true),st2M(Q.q3,true),st2M(Q.med,true)],
    rec,pmt:P?st2M(-P.mt):'',ratt:P?(P.finI>=0?'Rattrapé en '+a2Plur(P.remontee,'journée'):'il reste '+st2M(P.manque)):'',
    uw:s.querySelectorAll('#st2-b-recul .st2-uw-b i').length,J:D.J.length}});
const nb=x=>String(x).replace(/\s/g,' ');
ok(nb(vg.k[0])===nb(vg.att[0])&&nb(vg.k[1])===nb(vg.att[1]),'Résultat : journées vertes '+vg.k[0]+', journée moyenne '+vg.k[1]);
ok(vg.q.every(x=>nb(vg.regu).includes(nb(x))),'régularité : une journée sur deux entre Q1 et Q3, la médiane ('+vg.q.join(' · ')+')');
ok(nb(vg.rec).includes(nb(vg.pmt))&&nb(vg.rec).includes(nb(vg.ratt))&&vg.uw===vg.J,'plus gros recul '+vg.pmt+' et le temps pour le rattraper (« '+vg.ratt+' »), une barre sous l’eau par journée');
await p.evaluate(()=>window.__ouvrir('edge'));await p.waitForTimeout(200);
const ve=await p.evaluate(()=>{const D=window._st2D, E=D.ET, t=[...document.querySelectorAll('#st2-b-equation .st2-eq-t b')].map(b=>b.textContent.trim());
  return {t,att:[st2Pct(E.taux),st2M(E.moyG),st2Pct(E.tauxP),st2M(E.moyP),st2M(E.esper,true)],
    lec:document.querySelector('#st2-b-equation p.st2-lec').textContent,seuil:st2Pct(E.seuil),
    ja:document.querySelectorAll('#st2-b-equation .st2-ja').length,cr:document.querySelectorAll('#st2-b-equation .st2-ja-cr').length}});
ok(JSON.stringify(ve.t.map(nb))===JSON.stringify(ve.att.map(nb)),'l’équation de ton edge : '+ve.t.join(' · '));
ok(nb(ve.lec).includes(nb(ve.seuil))&&/(il te manque \d+ point|de marge|pile à l’équilibre)/i.test(ve.lec)&&ve.ja===3&&ve.cr>=2,'l’équilibre que demande ton ratio ('+ve.seuil+'), trois jauges avec leur repère orange');
await p.evaluate(()=>window.__ouvrir('quand'));await p.waitForTimeout(200);
const vq=await p.evaluate(()=>{const D=window._st2D, HD=st2HorDsc(D), T=D.T;
  const ins=T.filter(t=>t.pSec>=15.5*3600&&t.pSec<17.5*3600).length;
  return {ins:HD.ins.length,att:ins,hors:HD.hors.length,attH:T.length-ins,sans:HD.sans,lec:document.querySelector('#st2-b-hor p.st2-lec').textContent,pc:st2Pct(ins/T.length*100),
    tz:(document.querySelector('#st2-quand .st2-tz')||{}).textContent||''}});
ok(vq.ins===vq.att&&vq.hors===vq.attH&&vq.sans===0&&nb(vq.lec).includes(nb(vq.pc)),'horaires de la Discipline : '+vq.ins+' trades dans 15:30 → 17:30 (heure de Paris), '+vq.hors+' dehors — « '+vq.lec.slice(0,60)+'… »');
ok(/Chicago/.test(vq.tz),'pastille « relevé en heure de Chicago »');
// L'horloge, les jours de la semaine : zéro net, graduations, barres à l'échelle et posées sur le zéro.
const dg=await p.evaluate(()=>{
  const out={};
  ['#st2-quand .st2-ho-gr','#st2-quand .st2-jw-gr'].forEach(sel=>{
    const g=document.querySelector(sel);if(!g){out[sel]=null;return}
    const z=g.querySelector('.st2-dg-0'), zr=z&&z.getBoundingClientRect();
    const ys=[...g.querySelectorAll('.st2-dg-y span')].map(e=>e.textContent);
    const bars=[...g.querySelectorAll('.st2-dg-c>i.p,.st2-dg-c>i.n')];
    const petites=bars.filter(b=>b.getBoundingClientRect().height<2.9).length;
    const arr=bars.every(b=>{const c=getComputedStyle(b),p=b.classList.contains('p');
      const loin=parseFloat(p?c.borderTopLeftRadius:c.borderBottomLeftRadius), pres=parseFloat(p?c.borderBottomLeftRadius:c.borderTopLeftRadius);return loin>=3.5&&loin<=4.5&&pres<=1.5});
    const cale=bars.every(b=>{const r=b.getBoundingClientRect();return b.classList.contains('p')?Math.abs(r.bottom-zr.top)<2.5:Math.abs(r.top-zr.top)<2.5});
    const top=g.querySelector('.st2-dg-c>i.top'), pire=g.querySelector('.st2-dg-c>i.pire');
    out[sel]={zero:!!z&&parseFloat(getComputedStyle(z).borderTopWidth)>=1,ys,petites,arr,cale,
      top:top?getComputedStyle(top).outlineStyle:'',pire:pire?getComputedStyle(pire).outlineStyle:''};
  });
  const ax=[...document.querySelectorAll('#st2-quand .st2-ho-ax span:not(.mi)')].map(e=>e.textContent);
  const D=window._st2D, Q=(innerWidth<=640||ST2.horl==='60')?3600:900;
  const ks=D.T.map(t=>Math.floor(t.pSec/Q)*Q), h0=Math.floor(Math.min(...ks)/3600), h1=Math.ceil((Math.max(...ks)+Q)/3600);
  out.ax=ax;out.heures=h1-h0+1;
  out.paris=D.T.every(t=>t.pSec===((coachSec(t.t0)+7*3600)%86400));return out});
const H1=dg['#st2-quand .st2-ho-gr'], J1=dg['#st2-quand .st2-jw-gr'];
ok(H1&&H1.zero&&H1.ys.includes('$0')&&!H1.petites&&H1.arr&&H1.cale,'horloge : zéro net, graduations ('+(H1&&H1.ys.join(' '))+'), barres à l’échelle (arrondies de 4 px loin du zéro) posées sur le zéro');
ok(H1&&J1&&[H1.top,H1.pire,J1.top,J1.pire].every(x=>!/solid|dashed|dotted|double/.test(x)),'horloge et jours : ni cercle sur la meilleure colonne, ni sur la pire (le style Apple)');
ok(dg.ax.length===dg.heures||(W<=640&&dg.ax.length>=Math.ceil(dg.heures/2)),'horloge : les heures sur l’axe ('+dg.ax.join(' ')+')');
ok(J1&&J1.zero&&J1.ys.includes('$0')&&!J1.petites&&J1.arr&&J1.cale,'jours de la semaine : le même langage');
ok(dg.paris,'chaque trade est placé à l’heure de Paris (+7 h depuis Chicago)');
await p.evaluate(()=>window.__ouvrir('erreurs'));await p.waitForTimeout(200);
const vr=await p.evaluate(()=>{const D=window._st2D, K=D.cts, L=K.fuites.concat(K.pistes), SV=st2Surtrading(D), DL=st2Dll(D), TG=st2Tailles(D);
  const dv=[...document.querySelectorAll('#st2-b-nb .st2-sub:first-child .st2-dv')];
  return {badge:+(document.querySelector('#st2-b-liste h3 .a2-n')||{}).textContent,L:L.length,
    lignes:document.querySelectorAll('#st2-b-liste ol.st2-err:not(.forces)>li').length,
    ordre:[...document.querySelectorAll('#st2-b-liste ol.st2-err:not(.forces) .st2-err-t')].map(e=>e.textContent).join('|')===L.slice(0,ST2.cts?L.length:4).map(c=>c.titre).join('|'),
    nb:dv.length,G:SV.G.length,peu:dv.filter(x=>x.classList.contains('peu')).length,peuAtt:SV.G.filter(o=>o.n<SV.min).length,
    dll:document.querySelectorAll('#st2-b-dll .st2-dll-b i').length,dllL:DL.L.length,dllLec:document.querySelector('#st2-b-dll p.st2-lec').textContent,
    np:DL.proche.length,nd:DL.dep.length,
    tai:document.querySelector('#st2-b-taille').textContent,gros:TG.gros.length?TG.gros.length+' fois sur '+TG.apres:'jamais grossi',
    dur:document.querySelector('#st2-b-duree p.st2-lec').textContent,
    rep:document.querySelector('#st2-erreurs p.st2-rep').textContent}});
ok(vr.badge===vr.L&&vr.lignes===Math.min(4,vr.L)&&vr.ordre,'le classement de tes erreurs : '+vr.L+' (fuites et pistes), de la plus chère à la moins chère, 4 puis « Voir les autres »');
ok(/Ta fuite n°1/.test(vr.rep)&&(vr.L<2||new RegExp((vr.L-1===1?'Une autre':(vr.L-1)+' autres')+' (est|sont) classée').test(vr.rep)),'la réponse compte les mêmes erreurs que le classement (« '+vr.rep+' »)');
ok(vr.nb===vr.G&&vr.peu===vr.peuAtt,'sur-trading : une ligne par groupe de séances ('+vr.nb+'), les groupes de moins de 3 séances en gris « trop peu » ('+vr.peu+')');
ok(vr.dll===vr.dllL&&(vr.np||vr.nd?/frôlé|atteinte/.test(vr.dllLec):/Jamais au-delà de 80/.test(vr.dllLec)),'perte max du jour : une barre par séance ('+vr.dll+'), « '+vr.dllLec+' »');
ok(nb(vr.tai).includes(vr.gros),'taille qui grossit après une perte : « '+vr.gros+' »');
ok(/(Tu gardes tes perdants|Tu coupes vite|à peu près autant|Trop peu)/.test(vr.dur),'durées : « '+vr.dur.slice(0,70)+'… »');
await p.evaluate(()=>window.__ouvrir('comptes'));await p.waitForTimeout(200);
const vc=await p.evaluate(()=>{const D=window._st2D, C=st2Constance(D);
  return {r:[...document.querySelectorAll('#st2-comptes .st2-ring .st2-ring-l')].map(e=>e.textContent),pf:document.querySelectorAll('#st2-comptes .st2-pf-r').length,
    cs:[...document.querySelectorAll('#st2-b-const .st2-cs-v')].map(e=>e.textContent.replace(/\s/g,' ')),att:C.slice(0,6).map(o=>st2Pct(o.part).replace(/\s/g,' ')),
    hors:C.filter(o=>!D.F.comptes.some(x=>x.cle===o.cle)).length,
    lg:[...document.querySelectorAll('#st2-comptes .jd-flogo')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&Math.abs(r.width-r.height)>1}).length}});
ok(vc.r.length===3&&/Challenge/.test(vc.r[0])&&/Financé/.test(vc.r[1])&&/Live/.test(vc.r[2])&&vc.pf>=3,'comptes : 3 anneaux ('+vc.r.join(' · ')+'), '+vc.pf+' prop firms');
ok(JSON.stringify(vc.cs)===JSON.stringify(vc.att)&&vc.hors===0,'règle de constance : les comptes en cours de la période, leur part de la meilleure journée ('+(vc.cs.join(' · ')||'aucun')+')');
ok(vc.lg===0,'aucun logo de firme étiré');
// Les anneaux d'issue : l'anneau d'Activité d'Apple (apAnneau), sans pointillés ; leur cœur (le pourcentage, « N en
// cours », « Aucun … ») tient dans le disque libre sous l'arc.
const anx=await p.evaluate(()=>[...document.querySelectorAll('#st2-comptes .st2-ring')].map(r=>{
  const a=r.querySelector('.ap-an'), c=a&&a.querySelector('.ap-an-c');if(!a)return {ok:false,n:'sans anneau d’Activité'};
  const q=a.getBoundingClientRect(), cx=q.left+q.width/2, cy=q.top+q.height/2, cir=a.querySelector('circle.ap-an-p');
  const ep=+(cir&&cir.getAttribute('stroke-width'))||12, rin=(50-ep)/50*q.width/2;
  const pointilles=[...a.querySelectorAll('circle.ap-an-p')].some(x=>{const d=getComputedStyle(x).strokeDasharray;return d&&d!=='none'});
  let loin=0;if(c)[...c.children].forEach(e=>{const b=e.getBoundingClientRect();[[b.left,b.top],[b.right,b.top],[b.left,b.bottom],[b.right,b.bottom]].forEach(([x,y])=>{loin=Math.max(loin,Math.hypot(x-cx,y-cy))})});
  return {ok:!pointilles&&!!c&&loin<=rin+1,n:((r.querySelector('.st2-ring-l')||{}).textContent||'').split(' ')[0],loin:Math.round(loin),rin:Math.round(rin)}}));
ok(anx.length===3&&anx.every(x=>x.ok),'anneaux d’issue : l’anneau d’Activité, sans pointillés, le cœur dans le disque sous l’arc ('+anx.map(x=>x.n+' '+x.loin+' / '+x.rin+' px').join(' · ')+')');

// 8 bis. La forme simplifiée (choix de l'utilisateur, après l'équation et la Discipline : « la même chose pour les
// statistiques ») : en vue, les chiffres, les états, les graphiques, les conclusions courtes et les actions ; ce qui
// explique ou redit passe dans une bulle (data-st, au survol, au toucher et au clavier) et reste lu par un lecteur
// d'écran (.st2-sr). Rien n'est perdu.
await p.evaluate(()=>{window.__ouvrir('gain');window.scrollTo(0,0)});await p.waitForTimeout(200);
const FS_JS=()=>{
  window.__vu=e=>{if(!e||e.closest('.st2-sr,[hidden]'))return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1};
  window.__t=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()};
  window.__tip=e=>e&&e.hasAttribute('data-st')?window.__t(ST2_TIPS[+e.getAttribute('data-st')]||''):'';
  // les lignes d'une bulle, sans son en-tête
  window.__tipL=e=>{if(!e||!e.hasAttribute('data-st'))return [];const d=document.createElement('div');d.innerHTML=ST2_TIPS[+e.getAttribute('data-st')]||'';
    return [...d.children].filter(x=>!x.classList.contains('a2-tt-h')).map(x=>x.textContent.replace(/\s+/g,' ').trim()).filter(Boolean)};
  // le texte en vue d'un élément (sans ce que lit seulement un lecteur d'écran)
  window.__vis=el=>{const L=[];const w=n=>{for(const k of n.childNodes){if(k.nodeType===3){const t=k.textContent.trim();if(t)L.push(t)}
    else if(k.nodeType===1){if(k.classList.contains('st2-sr')||k.hidden)continue;const c=getComputedStyle(k);if(c.display==='none'||c.visibility==='hidden')continue;w(k)}}};w(el);return L.join(' ')};
};
await p.evaluate(FS_JS);
const fs=await p.evaluate(()=>{
  const nb=s=>String(s).replace(/\s+/g,' ').trim(), vu=window.__vu, tip=window.__tip;
  const v=document.getElementById('st2-verdict'), fa=document.getElementById('st2-faire');
  const caches=['.st2-cov0','#st2-verdict .st2-ve-p','#st2-verdict .st2-ks4 .st2-k-l','#st2-faire .st2-ct-src','#st2-faire .st2-ct-s','#st2-faire .st2-ct-p'];
  const enVue=caches.filter(s=>[...document.querySelectorAll(s)].some(vu)), absents=caches.filter(s=>!document.querySelector(s));
  const aj=tip(document.querySelector('.st2-ajour')), cov0=nb(document.querySelector('.st2-cov0').textContent);
  const vt=v.querySelector('h2.st2-ve-v .st2-tt-t'), vp=v.querySelector('.st2-ve-p');
  const ks=[...v.querySelectorAll('.st2-ks4>.st2-k')].map(c=>({tip:tip(c),lec:nb((c.querySelector('.st2-k-l')||{}).textContent||'')}));
  const fF=fa.querySelector('.st2-ct.faire .st2-ct-m b'), gF=fa.querySelector('.st2-ct.force .st2-ct-m b'), gP=fa.querySelector('.st2-ct.force .st2-ct-p');
  // restent en vue : le net, son écart, le verdict, les quatre valeurs et leur écart, le geste, la force, leurs chiffres
  const restent=[v.querySelector('.st2-net'),v.querySelector('.st2-s-cmp'),v.querySelector('h2.st2-ve-v'),v.querySelector('.st2-cov'),...v.querySelectorAll('.st2-ks4 dd'),...v.querySelectorAll('.st2-ks4 .st2-dl'),
    fa.querySelector('.st2-ct.faire .st2-ct-f>b'),fF,fa.querySelector('.st2-ct-r'),fa.querySelector('.st2-ct.force h3'),gF,fa.querySelector('.st2-or')].filter(Boolean);
  return {enVue,absents,n:caches.length,
    ajour:aj.includes(cov0)&&/Recalculé/.test(aj)&&document.querySelector('.st2-ajour').tabIndex===0,
    verdict:!vp||(!!vt&&tip(vt).includes(nb(vp.textContent))),
    ks:ks.length===4&&ks.every(k=>k.lec&&k.tip.includes(k.lec)),
    faire:!!fF&&vu(fF)&&/Elle vise ta fuite n°1/.test(tip(fF))&&fF.tabIndex===0,
    garde:!gF||(vu(gF)&&!!gP&&tip(gF).includes(nb(gP.textContent))),
    restent:restent.length>=14&&restent.every(vu),nRestent:restent.length}});
ok(!fs.absents.length&&!fs.enVue.length,'la forme simplifiée : la couverture de la barre, la phrase du verdict, la lecture des chiffres clés, d’où vient le geste, et la preuve de la force ne se voient plus et restent lus par un lecteur d’écran'+(fs.enVue.length?' — encore en vue : '+fs.enVue.join(', '):'')+(fs.absents.length?' — absents : '+fs.absents.join(', '):''));
ok(fs.ajour&&fs.verdict&&fs.ks&&fs.faire&&fs.garde,'rien n’est perdu : la couverture dans la bulle « À jour », la phrase du verdict dans la sienne, la lecture de chaque chiffre clé dans sa bulle, d’où vient le geste et la preuve de la force dans la bulle de leur chiffre'+(fs.ajour&&fs.verdict&&fs.ks&&fs.faire&&fs.garde?'':' '+JSON.stringify(fs)));
ok(fs.restent,'restent en vue : le net, son écart, le verdict, la couverture, les quatre valeurs et leur écart, le geste et son chiffre, sa règle, la force et son chiffre, l’action dorée ('+fs.nRestent+')');
// Rubrique par rubrique : la conclusion courte en vue ; ce qui l'explique dans la bulle du titre du bloc (et lu par un
// lecteur d'écran) ; ce qui redit les chiffres d'à côté, lu par un lecteur d'écran seulement.
const fsR={}, MESURE={};
for(const id of RUBS){
  await p.evaluate(id=>{window.__ouvrir(id);window.scrollTo(0,0)},id);await p.waitForTimeout(150);
  fsR[id]=await p.evaluate(id=>{
    const s=document.getElementById('st2-'+id), out={pb:[],tips:0,lecMax:0,lecMaxTxt:''};
    s.querySelectorAll('.st2-bloc').forEach(b=>{
      const P=b.querySelector(':scope>p.st2-lec'), tt=b.querySelector(':scope>.st2-bl-h h3 .st2-tt-t');
      const lecT=P?P.textContent.replace(/\s+/g,' '):'';
      if(tt){out.tips++;
        if(tt.tabIndex!==0)out.pb.push(b.id+' : titre à bulle non focusable');
        window.__tipL(tt).forEach(l=>{if(!lecT.includes(l))out.pb.push(b.id+' : « '+l.slice(0,40)+' » pas lu par un lecteur d’écran')})}
      if(P&&P.classList.contains('st2-sr')&&!tt&&b.id!=='st2-b-tailles')out.pb.push(b.id+' : aucune conclusion en vue ni bulle');
      if(P&&!P.classList.contains('st2-sr')){const t=window.__vis(P);if(t.length>out.lecMax){out.lecMax=t.length;out.lecMaxTxt=t}}
    });
    // le classement des erreurs : la preuve de chaque erreur dans la bulle de son titre
    s.querySelectorAll('.st2-err-l').forEach(li=>{const t=li.querySelector('.st2-err-t'), pr=li.querySelector('.st2-err-p');
      if(!t||!pr||window.__vu(pr)||!window.__tip(t).includes(pr.textContent.replace(/\s+/g,' ').trim()))out.pb.push('erreur « '+(t?t.textContent.slice(0,30):'?')+' » : preuve en vue ou perdue')});
    // les listes (sur-trading, revanche, durées, tailles…) : le libellé, la barre et la valeur en vue ; l'échantillon de
    // chaque ligne dans sa bulle, « trop peu » en vue
    s.querySelectorAll('.st2-dv[data-st]').forEach(r=>{const e=r.querySelector('.st2-dv-l em.st2-sr'), t=window.__tip(r);
      if(!e){out.pb.push('ligne « '+r.textContent.slice(0,20)+' » : échantillon en vue');return}
      e.textContent.split(' · ').forEach(x=>{if(!t.includes(x.replace(/\s+/g,' ').trim()))out.pb.push('ligne « '+r.textContent.slice(0,20)+' » : « '+x+' » hors de sa bulle')});
      if(r.classList.contains('peu')&&!/trop peu/.test(window.__vis(r)))out.pb.push('ligne « '+r.textContent.slice(0,20)+' » : « trop peu » hors de vue')});
    // les jours de la semaine : sous la barre, le jour et son net ; la part de vertes dans la bulle
    s.querySelectorAll('.st2-jw-gr .st2-dg-c[data-st]').forEach(c=>{if(!/vertes/.test(window.__tip(c)))out.pb.push('jour sans « vertes » dans sa bulle')});
    s.querySelectorAll('#st2-b-jours .st2-jw>em').forEach(e=>{if(window.__vu(e))out.pb.push('jour : la part de vertes encore en vue')});
    // les jours d'annonce : le compte cramé dans la bulle de la colonne
    s.querySelectorAll('.st2-an-c').forEach(c=>{if(!/cramé|aucune journée/i.test(window.__tip(c)))out.pb.push('annonce : le compte cramé hors de la bulle')});
    out.vis=window.__vis(document.getElementById('st2')).length;out.h=document.documentElement.scrollHeight;
    return out},id);
  MESURE[id]={texte:fsR[id].vis,hauteur:fsR[id].h,bulles:fsR[id].tips,conclusion:fsR[id].lecMax};
}
const pbs=Object.entries(fsR).flatMap(([id,o])=>o.pb.map(x=>id+' › '+x));
ok(!pbs.length,'chaque bloc : sa conclusion en vue, ce qui l’explique dans la bulle de son titre et lu par un lecteur d’écran ; preuves des erreurs, vertes des jours, comptes cramés des annonces dans leur bulle'+(pbs.length?' : '+pbs.slice(0,6).join(' | '):''));
const lecMax=Math.max(...Object.values(fsR).map(o=>o.lecMax));
ok(lecMax<=200,'chaque conclusion en vue tient en une ou deux lignes (la plus longue : '+lecMax+' caractères)'+(lecMax>200?' : '+Object.values(fsR).find(o=>o.lecMax===lecMax).lecMaxTxt:''));
console.log('MESURE',JSON.stringify(MESURE));
// Au clavier et au toucher, la bulle d'un titre de bloc s'ouvre.
await p.evaluate(()=>{window.__ouvrir('gain');window.scrollTo(0,0)});await p.waitForTimeout(150);
const bt=await p.evaluate(async()=>{const t=document.querySelector('#st2-b-recul .st2-bl-h .st2-tt-t');if(!t)return {t:false};
  t.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,150));t.focus();await new Promise(r=>setTimeout(r,80));
  const tt=document.getElementById('st2-tt'), clav=tt.classList.contains('on')&&/descente/.test(tt.textContent);t.blur();
  const r=t.getBoundingClientRect();t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:r.left+5,clientY:r.top+5}));
  await new Promise(r=>setTimeout(r,80));const doigt=tt.classList.contains('on')&&/descente/.test(tt.textContent);
  return {t:true,clav,doigt}});
ok(bt.t&&bt.clav&&bt.doigt,'la bulle d’un titre de bloc s’ouvre au clavier (focus) et au toucher');
await p.waitForTimeout(3400);

// 9. Le détail se déplie (souris et clavier), et se souvient.
await p.evaluate(()=>window.__ouvrir('gain'));await p.waitForTimeout(200);
await p.evaluate(()=>{const b=document.querySelector('[data-det="recul"]');window.scrollTo(0,b.getBoundingClientRect().top+scrollY-innerHeight/2)});await p.waitForTimeout(200);
await p.click('[data-det="recul"]');await p.waitForTimeout(150);
const d1=await p.evaluate(()=>{const b=document.querySelector('[data-det="recul"]'),z=document.getElementById('st2-d-recul');return {e:b.getAttribute('aria-expanded'),vis:!z.hidden&&z.getBoundingClientRect().height>20,t:b.textContent.trim(),m:JSON.parse(localStorage['jd-st2']).det.recul}});
ok(d1.e==='true'&&d1.vis&&/Masquer/.test(d1.t)&&d1.m===1,'« Voir le détail » déplie le bloc (aria-expanded, « Masquer le détail »), gardé');
await p.evaluate(()=>{window.stEntree=0;renderStats()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('st2-d-recul').hidden),'un nouveau rendu garde le détail ouvert');
await p.evaluate(()=>document.querySelector('[data-det="recul"]').focus());await p.keyboard.press('Enter');await p.waitForTimeout(120);
ok(await p.evaluate(()=>document.getElementById('st2-d-recul').hidden&&document.querySelector('[data-det="recul"]').getAttribute('aria-expanded')==='false'&&!JSON.parse(localStorage['jd-st2']).det.recul),'au clavier, Entrée le replie');

// 10. Les liens : « Toutes tes erreurs », « Voir le détail » d'une erreur, la rubrique suivante.
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelector('#st2-faire [data-aller="st2-b-liste"]').click());await posee();
// (la place du bloc dans la mise en page, sans le glissement de son entrée : st2DocY)
const l1=await p.evaluate(()=>{const s=document.getElementById('st2-b-liste');return {top:s?st2DocY(s)-scrollY:-1,bas:st2DockBas(),flash:!!s&&s.classList.contains('st2-flash')}});
ok(l1.top>=l1.bas&&l1.top<=l1.bas+40&&(await navOn())==='erreurs','« Toutes tes erreurs » vient au classement, sous la barre ('+Math.round(l1.top)+' / '+Math.round(l1.bas)+')');
const l2=await p.evaluate(async()=>{const b=[...document.querySelectorAll('#st2-b-liste .st2-ct-lien[data-rub]')].find(x=>x.getAttribute('data-rub')!=='erreurs');if(!b)return null;
  const rub=b.getAttribute('data-rub'),bloc=b.getAttribute('data-aller');b.click();await new Promise(r=>setTimeout(r,200));
  const s=document.getElementById(bloc);return {rub,bloc,ok:!!s&&s.classList.contains('st2-flash')&&!!s.closest('#st2-'+rub)}});
await posee();
ok(!l2||l2.ok,'« Voir le détail » d’une erreur va à son bloc et l’allume'+(l2?' ('+l2.rub+' › '+l2.bloc+')':''));
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('#st2 .st2-nav [data-nav="carte"]').click()});await posee();
const l3=await p.evaluate(()=>{const s=document.getElementById('st2-carte');return {top:s?st2DocY(s)-scrollY:-1,bas:st2DockBas()}});
ok(l3.top>=l3.bas&&l3.top<=l3.bas+40&&(await navOn())==='carte','« Carte des séances » du sommaire : la carte vient sous la barre ('+Math.round(l3.top)+' / '+Math.round(l3.bas)+')');

// 11. La période pilote tout ; la rubrique ouverte reste.
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(150);
ok(await p.evaluate(()=>(document.querySelector('.st2-barre .a2-rail .on')||{}).textContent==='30 jours'),'période par défaut : 30 jours');
const cov30=await p.evaluate(()=>document.querySelector('#st2-verdict .st2-cov').textContent);
await p.click('.st2-barre [data-per="mois"]');await p.waitForTimeout(1200);
const pm=await p.evaluate(()=>({cov:document.querySelector('#st2-verdict .st2-cov').textContent,sec:!!document.getElementById('st2-edge'),mot:(document.querySelector('#st2-verdict .st2-s-mot')||{}).textContent,
  rep:document.querySelector('#st2-edge p.st2-rep').textContent,att:window.__txt(st2RubVerdict(window._st2D,'edge').rep)}));
ok(pm.cov!==cov30&&pm.sec&&nb(pm.rep)===nb(pm.att),'« Ce mois » : la couverture change, les rubriques se relisent ('+pm.mot+')');
await p.click('.st2-barre [data-per="tout"]');await p.waitForTimeout(1500);
const tt=await p.evaluate(()=>{const b=document.querySelector('#st2-verdict .st2-net');const Sc=statsCalc();const auj=todayISO();
  return {v:+b.dataset.v,s:Object.keys(Sc.parJour).filter(k=>k<=auj).reduce((a,k)=>a+Sc.parJour[k].net,0),per:JSON.parse(localStorage['jd-st2']).per,
    mot:(document.querySelector('#st2-verdict .st2-s-mot')||{}).textContent,dl:(document.querySelector('#st2-verdict .st2-ks4 .st2-dl')||{}).textContent||''}});
ok(Math.abs(tt.v-tt.s)<0.01&&tt.per==='tout'&&tt.mot==='Tout','Depuis le début : net '+tt.v.toFixed(2)+' = Σ parJour, mot « Tout »');
ok(/30 derniers jours/.test(tt.dl),'Depuis le début : chaque chiffre clé se compare sur tes 30 derniers jours ('+tt.dl.trim()+')');
await p.click('.st2-barre [data-per="30j"]');await p.waitForTimeout(1200);
ok(await p.evaluate(c=>document.querySelector('#st2-verdict .st2-cov').textContent===c,cov30),'retour à « 30 jours »');
// L'Empire lit toute l'histoire.
const emp=await p.evaluate(()=>{const d=getUserData();let n=0;Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>((a[ph]&&a[ph].days)||[]).forEach(j=>{if(j.date||(parseFloat(j.pl)||0)!==0||(j.status||'')!=='')n++})));
  return {a:statsCalc().seances,n,p:st2Donnees(getUserData()).S.seances}});
ok(emp.a===emp.n&&emp.p<emp.a,'statsCalc() sans argument : toute l’histoire ('+emp.a+' séances, '+emp.p+' sur 30 jours)');

// 12. « Un mois »
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
await p.click('.st2-un');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!document.querySelector('.st2-pop[role=dialog].jd-cf-pop')),'« Un mois » ouvre la fenêtre maison');
ok(await p.evaluate(()=>{const l=[...document.querySelectorAll('.st2-pop .st2-mo')];const dispo=new Set(statsMoisDispos());return l.some(b=>b.disabled)&&l.every(b=>b.disabled===!(dispo.has(b.dataset.k)&&b.dataset.k<=todayISO().slice(0,7)))}),'les mois sans données sont désactivés');
await cap('mois');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('.st2-pop')&&document.activeElement&&document.activeElement.classList.contains('st2-un')),'Échap ferme et rend le focus au bouton');
await p.click('.st2-un');await p.waitForTimeout(200);
const moisK=await p.evaluate(()=>{const b=[...document.querySelectorAll('.st2-pop .st2-mo:not([disabled])')].find(x=>x.dataset.k<todayISO().slice(0,7));b.click();return b.dataset.k});
await p.waitForTimeout(800);
const pmo=await p.evaluate(()=>({t:(document.querySelector('.st2-barre .a2-rail .on')||{}).textContent,per:JSON.parse(localStorage['jd-st2']).per}));
ok(pmo.per===moisK&&/^[a-zéû]+\.? \d{4}$/.test(pmo.t),'mois choisi : pilule « '+pmo.t+' », per '+pmo.per);
await p.click('.st2-barre [data-per="30j"]');await p.waitForTimeout(1500);

// 13. Le dédoublonnage des comptes linkés, l'heure de Paris, la mémoire des trades.
const dd=await p.evaluate(()=>{const d=getUserData(),D=st2Donnees(d),de=D.B.de,a=D.B.a;let net=0;
  Object.values(d.accounts).forEach(acc=>['challenge','funded'].forEach(ph=>{const pd=acc[ph];const L=pd&&pd.tv&&pd.tv.trades;if(!L)return;const tx=tvTauxFn(pd,acc);
    L.forEach(t=>{if(t.date&&t.date>=de&&t.date<=a)net+=tvNet(t,tx(t))})}));
  return {T:D.T.length,Tc:D.Tc.length,cop:D.cov.copies,net:D.R.net,attendu:net,c:window.__copies}});
ok(dd.T<dd.Tc&&dd.Tc-dd.T===dd.c&&dd.cop===dd.c,'dédoublonnage dans le groupe linké : '+dd.Tc+' copies → '+dd.T+' décisions ('+dd.c+' trades copiés)');
ok(Math.abs(dd.net-dd.attendu)<0.01,'l’argent compte chaque copie : net = Σ tvNet de toutes les copies ('+dd.net.toFixed(2)+')');
ok(await p.evaluate(()=>{const A=getUserData().accounts;A['ST-X']=JSON.parse(JSON.stringify(A['ST-A-C']));const D=st2Donnees(getUserData());const r=D.Tc.length-D.T.length;delete A['ST-X'];return r===window.__copies+0&&D.T.filter(t=>t.cle==='ST-X').length>0}),'des comptes non linkés ne sont jamais réunis');
const par=await p.evaluate(()=>[st2Paris('2026-10-06','09:30:00'),st2Paris('2026-10-06','18:30:00'),Object.keys(ST2_OFF).length,st2Paris('2026-11-02','09:30:00'),st2Paris('2026-10-26','09:30:00')]);
ok(par[0].s===16*3600+1800&&par[0].d==='2026-10-06'&&par[1].s===3600+1800&&par[1].d==='2026-10-07','Chicago 09:30 → Paris 16:30 ; 18:30 → 01:30 le lendemain');
ok(par[3].s===16*3600+1800&&par[4].s===15*3600+1800&&par[2]<60,'passages à l’heure d’hiver, cache ST2_OFF ('+par[2]+' clés)');
const mem=await p.evaluate(()=>{const d=getUserData(),a=d.accounts['ST-A-C'],tv=a.challenge.tv;const iso=tv.trades[0].date;
  tv.fraisJour=tv.fraisJour||{};tv.fraisJour[iso]=12.5;window._st2T=null;let D=st2Donnees(getUserData());const f0=D.R.frais;
  tv.fraisJour[iso]=48.3;D=st2Donnees(getUserData());const f1=D.R.frais;
  a.displayName='Apex Renommé';D=st2Donnees(getUserData());const nom=D.T.filter(t=>t.cle==='ST-A-C').every(t=>t.nom==='Apex Renommé');
  delete tv.fraisJour[iso];a.displayName='Apex 50K';window._st2T=null;renderStats();return {f0,f1,nom}});
ok(Math.abs((mem.f1-mem.f0)-(48.3-12.5))<0.01&&mem.nom,'mémoire des trades : frais corrigés ('+mem.f0.toFixed(2)+' → '+mem.f1.toFixed(2)+'), nom du compte à jour');

// 14. Les bulles
if(W>640){
  await p.evaluate(()=>window.__ouvrir('edge'));
  await p.evaluate(()=>document.querySelector('#st2-edge .st2-ja').scrollIntoView({block:'center'}));await p.waitForTimeout(250);
  const bj=await p.evaluate(()=>{const z=document.querySelector('#st2-edge .st2-ja').getBoundingClientRect();return {x:z.left+z.width/2,y:z.top+z.height/2}});
  await p.mouse.move(bj.x,bj.y);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>{const t=document.querySelector('.a2-tt.on');return !!t&&/équilibre/i.test(t.textContent)}),'bulle d’une jauge de l’edge (équilibre)');
  await p.mouse.move(2,H-2);
  await p.evaluate(()=>window.__ouvrir('gain'));
  await p.evaluate(()=>document.querySelector('.st2-co-gr').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
  const g=await p.evaluate(()=>{const r=document.querySelector('.st2-co-gr').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
  await p.mouse.move(g.x,g.y);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>{const t=document.querySelector('.a2-tt.on');return !!t&&/Cumul/.test(t.textContent)&&/\d{4}/.test(t.textContent)}),'viseur de la courbe : « Cumul » et une date');
  await p.mouse.move(2,H-2);
}
// Au clavier : Tab jusqu'à une jauge (la page défile pour la montrer) ; sa bulle s'ouvre et la suit.
await p.evaluate(()=>{window.__ouvrir('edge');window.scrollTo(0,0);document.querySelector('#st2-b-equation .st2-eq-r').focus({preventScroll:true})});
await p.keyboard.press('Tab');await p.waitForTimeout(400);
const bk=await p.evaluate(()=>{const a=document.activeElement, t=document.querySelector('#st2-tt.on');if(!a||!t)return {a:a&&a.className,t:!!t};
  const r=a.getBoundingClientRect(), q=t.getBoundingClientRect();
  return {ja:a.classList.contains('st2-ja'),txt:/équilibre/i.test(t.textContent),pres:q.top>=r.bottom-2&&q.top<=r.bottom+14||q.bottom<=r.top+2&&q.bottom>=r.top-14,dedans:q.top>=0&&q.bottom<=innerHeight&&r.top>=0&&r.bottom<=innerHeight}});
ok(bk.ja&&bk.txt&&bk.pres&&bk.dedans,'au clavier, Tab jusqu’à une jauge : sa bulle s’ouvre et la suit quand la page défile'+(bk.ja?'':' '+JSON.stringify(bk)));
// (les cases de la carte des séances : une grille, une seule case dans l'ordre des tabulations, les flèches pour les autres)
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2 [data-st]')].every(e=>(e.tabIndex>=0||!!e.closest('[role=grid]'))&&!e.hasAttribute('data-tip'))&&document.querySelectorAll('#st2-tt').length===1),'tout élément à bulle est focusable, une seule bulle #st2-tt');

// 15. La semaine : seul son bloc se redessine.
await p.evaluate(()=>window.__ouvrir('gain'));await p.waitForTimeout(150);
ok(await p.evaluate(()=>document.querySelector('#st2-semaine [aria-label="Semaine suivante"]').disabled),'« Semaine suivante » désactivé sur la semaine en cours');
const s0=await p.evaluate(()=>{document.getElementById('st2-b-courbe').dataset.x='1';return document.querySelector('#st2-semaine p.st2-lec').textContent});
await p.evaluate(()=>document.querySelector('#st2-semaine [aria-label="Semaine précédente"]').scrollIntoView({block:'center'}));
await p.click('#st2-semaine [aria-label="Semaine précédente"]');await p.waitForTimeout(250);
const s1=await p.evaluate(()=>({h:document.querySelector('#st2-semaine p.st2-lec').textContent,x:document.getElementById('st2-b-courbe').dataset.x,f:document.activeElement&&document.activeElement.getAttribute('aria-label')}));
ok(s1.h!==s0&&s1.x==='1'&&s1.f==='Semaine précédente','semaine précédente : seul le rapport change, le focus reste sur la flèche');
await p.click('#st2-semaine [aria-label="Semaine suivante"]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>rapSem===0&&document.querySelector('#st2-semaine [aria-label="Semaine suivante"]').disabled),'retour à la semaine en cours');

// 16. « Ajouter à ma Discipline » : une fenêtre maison, la règle une seule fois ; un double clic n'ajoute rien de plus.
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(150);
const lab=await p.evaluate(()=>{const b=document.querySelector('#st2-faire .st2-or');if(!b)return null;const i=+b.getAttribute('onclick').match(/\((\d+)/)[1];b.click();return window._st2D.cts.tous[i].regle});
if(lab){
  await p.waitForTimeout(400);
  ok(await p.evaluate(()=>[...document.querySelectorAll('button')].some(b=>b.offsetParent&&b.textContent.trim()==='Ajouter')),'« Ajouter à ma Discipline » ouvre la fenêtre maison');
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.textContent.trim()==='Ajouter');b&&b.click()});await p.waitForTimeout(500);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Compris/.test(x.textContent));b&&b.click()});await p.waitForTimeout(300);
  ok(await p.evaluate(l=>(getUserData().risk.regles||[]).filter(x=>x.label===l).length===1&&dscRegles().some(r=>r.label===l),lab),'la règle « '+lab+' » est dans la Discipline, une seule fois');
  ok(await p.evaluate(()=>{const b=[...document.querySelectorAll('#st2-faire button')].find(x=>/Dans tes règles/.test(x.textContent));return !!b&&b.disabled}),'le bouton devient « ✓ Dans tes règles », désactivé');
}else ok(false,'aucun bouton « Ajouter à ma Discipline »');
await p.evaluate(()=>window.__ouvrir('erreurs'));
const dbl=await p.evaluate(async()=>{if(!ST2.cts)st2CtsBascule();const b=[...document.querySelectorAll('#st2-b-liste .st2-ct-mini')].find(x=>!x.disabled);if(!b)return null;
  const i=+b.getAttribute('onclick').match(/\((\d+)/)[1], lab=window._st2D.cts.tous[i].regle;b.click();b.click();await new Promise(r=>setTimeout(r,400));
  const n=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()==='Ajouter').length;
  [...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()==='Ajouter').forEach(x=>x.click());await new Promise(r=>setTimeout(r,500));
  [...document.querySelectorAll('button')].filter(x=>x.offsetParent&&/Compris/.test(x.textContent)).forEach(x=>x.click());await new Promise(r=>setTimeout(r,300));
  return {n,lab,c:(getUserData().risk.regles||[]).filter(r=>r.label===lab).length,deja:!![...document.querySelectorAll('#st2-b-liste button')].find(x=>/Dans tes règles/.test(x.textContent))}});
await p.evaluate(()=>{if(ST2.cts)st2CtsBascule()});
ok(!!dbl&&dbl.n===1&&dbl.c===1&&dbl.deja,'« Ajouter cette règle » du classement, double clic : '+(dbl?dbl.n+' fenêtre, « '+dbl.lab+' » ajoutée '+dbl.c+' fois':'aucun bouton à tester'));

// 17. Mouvement réduit : tout est là d'emblée.
const calme=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');window.stEntree=1;renderStats();st2Per('3m');await new Promise(r=>setTimeout(r,200));
  const h=document.getElementById('st2'),v=document.querySelector('#st2-verdict .st2-sc .ligne');
  const an=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#st2')&&a.playState==='running'});
  const r={cls:h.className,v:v?getComputedStyle(v).strokeDashoffset:'',va:v?getComputedStyle(v).strokeDasharray:'',an:an.length,
    noms:[...new Set(an.map(a=>a.animationName||a.transitionProperty||'?'))].slice(0,6).join(','),caches:[...h.querySelectorAll('.st2-pl')].filter(e=>+getComputedStyle(e).opacity<1).length};
  document.documentElement.classList.remove('v2-calme');return r});
ok(!/st2-entree|st2-trace/.test(calme.cls)&&(calme.v===''||calme.v==='0px')&&(calme.va===''||calme.va==='none'),'mouvement réduit : la courbe du pupitre est là tout de suite');
ok(calme.an===0&&calme.caches===0,'mouvement réduit : aucune animation ('+calme.an+(calme.noms?' : '+calme.noms:'')+'), toutes les plaques là');
await p.emulateMedia({reducedMotion:'reduce'});
const pr2=await p.evaluate(async()=>{window.stEntree=1;renderStats();st2Onglet('quand');await new Promise(r=>setTimeout(r,200));
  return {an:document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#st2')&&a.playState==='running'}).length,
    caches:[...document.querySelectorAll('#st2 .st2-pl')].filter(e=>+getComputedStyle(e).opacity<1).length}});
await p.emulateMedia({reducedMotion:'no-preference'});
ok(pr2.an===0&&pr2.caches===0,'prefers-reduced-motion : aucune animation, la rubrique ouverte là ('+pr2.an+', '+pr2.caches+')');
await p.evaluate(()=>{st2Per('30j')});await p.waitForTimeout(400);

// 18. Le focus clavier survit au rendu (période, onglet).
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('.st2-barre [data-per="30j"]').focus()});
await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const a=document.activeElement;return !!a&&a.getAttribute('data-per')==='30j'&&a.closest('#st2')}),'le focus reste sur la pilule de période après le rendu');
await p.evaluate(()=>{document.querySelector('#st2 .st2-nav [data-nav="quand"]').focus({preventScroll:true});window.stEntree=0;renderStats()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const a=document.activeElement;return !!a&&a.getAttribute('data-nav')==='quand'}),'le focus reste sur le bouton du sommaire après un nouveau rendu');

// 19. « Un mois » et le panneau du jour du calendrier ne suivent pas dans une autre vue.
await p.click('.st2-un');await p.waitForTimeout(200);
const vues=await p.evaluate(async()=>{switchView('home');await new Promise(r=>setTimeout(r,100));const pop=!!document.querySelector('.st2-pop');
  kalDepuisAccueil(todayISO());await new Promise(r=>setTimeout(r,300));
  switchView('stats');await new Promise(r=>setTimeout(r,300));return {pop,apres:!!document.querySelector('#kal-p.on')}});
ok(!vues.pop&&!vues.apres,'« Un mois » se ferme quand on quitte la vue ; le panneau du jour ne revient pas');
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
if(W>640){await p.click('.st2-un');await p.waitForTimeout(200);const o1=await p.evaluate(()=>!!document.querySelector('.st2-pop'));
  await p.mouse.move(W/2,H-60);await p.mouse.wheel(0,300);await p.waitForTimeout(400);
  const o2=await p.evaluate(()=>!!document.querySelector('.st2-pop'));
  ok(o1&&!o2,'sur ordinateur, « Un mois » se ferme au défilement');
  await p.evaluate(()=>st2MoisFermer(true));}
await p.waitForTimeout(2600);

// 20. Au doigt : un premier toucher sur une journée montre sa bulle, le second l'ouvre dans le calendrier.
const doigt=await p.evaluate(async()=>{
  const z=[...document.querySelectorAll('#st2-verdict .st2-cb i[data-kal]')].pop();if(!z)return null;
  z.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,200));
  const tape=()=>{const r=z.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    z.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:x,clientY:y}));
    z.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}))};
  tape();await new Promise(r=>setTimeout(r,120));
  const t=document.getElementById('st2-tt'), tr=t.getBoundingClientRect(), zr=z.getBoundingClientRect();
  const un={vue:currentView,on:t.classList.contains('on'),dessus:tr.bottom<=zr.top+2,txt:/Touche encore/.test(t.textContent)};
  tape();await new Promise(r=>setTimeout(r,300));
  const deux=currentView;switchView('stats');await new Promise(r=>setTimeout(r,300));
  return {un,deux}});
if(doigt){
  ok(doigt.un.vue==='stats'&&doigt.un.on&&doigt.un.txt&&doigt.un.dessus,'au doigt, un premier toucher montre la bulle au-dessus de la journée');
  ok(doigt.deux==='calendar','le second toucher ouvre la journée dans le calendrier');
}
await p.waitForTimeout(2600);

// 21. Une saisie : un rendu sans animation, la page ne bouge pas.
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d;st2Planifier()};window.scrollTo(0,600)});await p.waitForTimeout(300);
const y0=await p.evaluate(()=>scrollY);
await p.evaluate(()=>saveUserData(getUserData()));await p.waitForTimeout(100);
const an=await p.evaluate(()=>({c:document.getElementById('st2').className,y:scrollY}));
ok(!/st2-entree|st2-trace/.test(an.c)&&an.y===y0,'saveUserData : un rendu sans animation, scrollY gardé ('+an.y+')');

// 22. La barre collante : la période et les onglets restent en haut ; aucun texte ne se lit derrière.
for(const y of [700,1650,2600]){
  await p.evaluate(y=>window.scrollTo(0,Math.min(y,document.documentElement.scrollHeight-innerHeight)),y);await p.waitForTimeout(450);
  const v=await p.evaluate(()=>{const h=document.getElementById('st2'),d=h.querySelector('.st2-dock'),b=h.querySelector('.st2-barre'),t=document.querySelector('.v2-tick');
    const dr=d.getBoundingClientRect(),br=b.getBoundingClientRect(),tr=t?t.getBoundingClientRect():{top:0,bottom:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h'))||64};
    const c=getComputedStyle(d,'::before'),px=x=>parseFloat(x)||0;
    const vt=dr.top+px(c.top),vb=dr.bottom-px(c.bottom),vl=dr.left+px(c.left),vr=dr.right-px(c.right);
    const fond=c.backgroundImage.match(/rgba?\([^)]*\)/);const a=fond?(fond[0].split(',')[3]?parseFloat(fond[0].split(',')[3]):1):0;
    const tabs=[...h.querySelectorAll('.st2-nav [data-nav]')].some(x=>{const r=x.getBoundingClientRect();return r.top>=br.top&&r.bottom<=br.bottom});
    const per=!!h.querySelector('.st2-barre [data-per]');
    return {colle:h.classList.contains('st2-colle'),dTop:dr.top,tBas:tr.bottom,op:+c.opacity,a,tabs,per,
      couvre:vt<=tr.top+1&&vb>=br.bottom+8&&vl<=br.left-8&&vr>=br.right-8}});
  ok(v.colle&&Math.abs(v.dTop-v.tBas)<1.5&&v.op===1&&v.a>=0.99&&v.couvre&&v.tabs&&v.per,'barre collée à '+y+' px : période et sommaire sous la bande, voile opaque');
  await p.screenshot({path:S+'shots/stats2_colle_'+y+'_'+W+'.png',clip:{x:0,y:0,width:W,height:W>640?280:260}});
}
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.getElementById('st2').classList.contains('st2-colle')),'en haut de page, la barre n’est pas collée (pas de voile)');
// Un bouton du sommaire touché depuis le haut de la page amène la rubrique sous la barre.
await p.evaluate(()=>document.querySelector('#st2 .st2-nav [data-nav="quand"]').click());await posee();
const anc=await p.evaluate(()=>{const s=document.getElementById('st2-quand'),b=document.querySelector('.st2-barre').getBoundingClientRect();return {s:st2DocY(s)-scrollY,b:b.bottom}});
ok(anc.s>=anc.b+6&&anc.s<=anc.b+40,'le sommaire amène sa rubrique juste sous la barre ('+Math.round(anc.s)+' px, barre jusqu’à '+Math.round(anc.b)+' px)');

// 23. Rubrique par rubrique, détails ouverts : rien ne déborde, cibles de 40 px au doigt, la palette, le style Apple.
for(const id of RUBS){
  await p.evaluate(id=>{window.__ouvrir(id);document.querySelectorAll('#st2-'+id+' [data-det][aria-expanded="false"]').forEach(b=>b.click());window.scrollTo(0,0)},id);await p.waitForTimeout(300);
  // (le texte lu par un lecteur d'écran seulement, .st2-sr, est découpé à 1 px : il ne déborde pas)
  const deb=await p.evaluate(()=>[...document.querySelectorAll('#st2 *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.st2-nav,.a2-rail,[data-st2-rail],.st2-s-fond,.st2-s-mot,.st2-pl-dec,.st2-sr')})
    .map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+Math.round(e.getBoundingClientRect().right)).slice(0,8));
  ok(!deb.length,id+' : rien ne déborde à '+W+' px'+(deb.length?' : '+deb.join(' ; '):''));
  if(W<=860){
    const petits=await p.evaluate(()=>[...document.querySelectorAll('#st2 button,#st2 [role=tab],#st2 a[href]')].filter(b=>{if(b.closest('[hidden]')||!b.offsetParent)return false;
      // (une case de la carte des séances : 40 px de haut, au moins 32 de large sur 360 px — cinq jours et leurs deux colonnes)
      const r=b.getBoundingClientRect();if(b.classList.contains('st2-hc'))return r.height<39.5||r.width<31.5;return r.width&&(r.height<39.5||r.width<39.5)}).map(b=>(b.textContent.trim()||b.getAttribute('aria-label')||b.className).slice(0,24)+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)).slice(0,8));
    ok(!petits.length,id+' : au doigt, cibles d’au moins 40 px'+(petits.length?' : '+petits.join(' | '):''));
  }
  // La palette : graphiques en couleurs pleines (le vert #30D158 d'Apple), vert profond sur les autres éléments, vert pâle
  // au texte, aucun blanc en accent, aucun or plein.
  const pal=await p.evaluate(()=>{
    const rgba=s=>{const m=String(s).match(/rgba?\(([^)]+)\)/g);return (m||[]).map(x=>{const v=x.replace(/rgba?\(|\)/g,'').split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}})};
    const hsl=c=>{const r=c.r/255,g=c.g/255,b=c.b/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;
      if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return {h,s,l}};
    const ve=rgba(getComputedStyle(document.documentElement).getPropertyValue('--ve-p'))[0]||{a:.55};
    const maxA=Math.max(.55,ve.a)+.02, bad=[];
    const vert=c=>{const x=hsl(c);return x.h>=105&&x.h<=165&&x.s>.35&&c.a>.04}, pale=c=>hsl(c).l>=.52;
    const plein=c=>c.a>=.9&&Math.abs(48-c.r)+Math.abs(209-c.g)+Math.abs(88-c.b)<=12;
    const blanc=c=>c.r>235&&c.g>235&&c.b>235;
    const nom=e=>(e.getAttribute&&e.getAttribute('class')||e.tagName).toString().slice(0,40);
    const voir=(e,pseudo)=>{const c=getComputedStyle(e,pseudo);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return;
      const svg=!pseudo&&e instanceof SVGElement, texte=/^(text|tspan)$/i.test(e.tagName);
      const ico=svg&&(()=>{const o=e.ownerSVGElement||e, r=o.getBoundingClientRect();return r.width<=26&&r.height<=26})();
      if(ico)return;
      const props=['backgroundColor','borderTopColor','borderLeftColor','outlineColor','boxShadow'].concat(svg?(texte?['stroke']:['fill','stroke']):[]);
      props.forEach(k=>{const v=c[k];if(!v||v==='none')return;
        if(k.startsWith('border')&&parseFloat(c[k.replace('Color','Width')])<0.5)return;
        if(k==='outlineColor'&&(c.outlineStyle==='none'||parseFloat(c.outlineWidth)<0.5))return;
        if(k==='stroke'&&parseFloat(c.strokeWidth)<0.5)return;
        const r0=pseudo?null:e.getBoundingClientRect(), ww=pseudo?parseFloat(c.width)||0:r0.width, hh0=pseudo?parseFloat(c.height)||0:r0.height;
        const mince=k!=='boxShadow'&&!k.startsWith('border')&&Math.min(ww,hh0)<=14&&Math.max(ww,hh0)<200;
        const texte0=!pseudo&&[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim());
        rgba(v).forEach(x=>{if(vert(x)&&(pale(x)||(x.a>maxA&&x.g>150&&!plein(x))))bad.push(nom(e)+(pseudo||'')+' '+k+' '+v);
          if(vert(x)&&!plein(x)&&x.a>=.2&&x.a<.9&&mince&&!texte0&&(k==='backgroundColor'||k==='fill'))bad.push(nom(e)+(pseudo||'')+' translucide '+k+' '+v);
          if(blanc(x)&&x.a>=.5&&(k==='stroke'||k==='fill'||k==='outlineColor'||(k==='backgroundColor'&&e.getBoundingClientRect().height<=14)))bad.push(nom(e)+(pseudo||'')+' blanc '+k+' '+v);
          const hh=hsl(x);if(hh.h>=38&&hh.h<=52&&hh.s>.5&&x.a>.85&&k==='backgroundColor'&&!e.closest('.st2-or'))bad.push(nom(e)+(pseudo||'')+' or plein '+v)})});
      const pt=(()=>{const r=e.getBoundingClientRect();return r.width<=16&&r.height<=16})();
      rgba(c.backgroundImage).forEach(x=>{if(vert(x)&&(pale(x)||x.a>(pt?maxA:.2)))bad.push(nom(e)+(pseudo||'')+' dégradé '+c.backgroundImage.slice(0,60))});
    };
    // (la carte des séances, la carte thermique : ses crans pleins, du vert sombre au vert d'Apple — choix de l'utilisateur)
    document.querySelectorAll('#st2 *').forEach(e=>{if(e.closest('.jd-flogo,.st2-or,.st2-hc,.st2-hleg'))return;voir(e);voir(e,'::before');voir(e,'::after')});
    return {bad:[...new Set(bad)],maxA:maxA.toFixed(2)}});
  ok(!pal.bad.length,id+' : palette (graphiques pleins, vert profond ≤ '+pal.maxA+' ailleurs, aucun blanc en accent, aucun or plein)'+(pal.bad.length?' : '+pal.bad.slice(0,8).join(' | '):''));
  // Plus de matière certificat (le style Apple, choix de l'utilisateur : la matière certificat — fond noir, lueur verte ou
  // rouge dans le coin — « à laisser que pour les cards challenge certificat ») ; le vert et le rouge ne disent qu'un gain
  // ou une perte : aucun texte vert ou rouge sans chiffre, aucun point d'état, aucun liseré, aucune bordure colorée.
  const ap=await p.evaluate(()=>{
    const rgba=s=>(String(s).match(/rgba?\([^)]+\)/g)||[]).map(x=>{const v=x.replace(/rgba?\(|\)/g,'').split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}});
    const teinte=c=>{if(!c)return '';const mx=Math.max(c.r,c.g,c.b),mn=Math.min(c.r,c.g,c.b);if(mx-mn<40)return '';return c.g===mx&&c.g-c.r>60?'vert':c.r===mx&&c.r-c.g>60?'rouge':''};
    const GAIN=/[▲↑+∞]|\d|validé|payé|gagn|positi|réussi|atteint|avance|respect|vert|tenu|parfait|rentable|hausse|au-dessus/i;
    const PERTE=/[▼↓−-]|\d|cramé|perd|négati|manqué|rouge|baisse|en dessous|perte|stop|liquid|danger/i;
    const nom=e=>((e.getAttribute&&e.getAttribute('class'))||e.tagName).toString().slice(0,30);
    const cert=[], acc=[];
    document.querySelectorAll('#st2 *').forEach(e=>{if(e.closest('.jd-flogo')||!e.getClientRects().length)return;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.15)return;
      if(/radial-gradient/.test(c.backgroundImage)&&rgba(c.backgroundImage).some(x=>x.a>=.1&&teinte(x)))cert.push(nom(e));
      if(e instanceof SVGElement)return;
      const own=[...e.childNodes].filter(k=>k.nodeType===3).map(k=>k.nodeValue).join('').trim(), t=teinte(rgba(c.color)[0]);
      if(own&&t&&!(t==='vert'?GAIN:PERTE).test(own)&&!/^[+−\-]?[$€%.,\u202f\s]?$/.test(own))acc.push('texte '+t+' sans chiffre « '+own.slice(0,30)+' »');
      const r=e.getBoundingClientRect();
      // (le point d'une courbe dit le gain ou la perte de sa valeur : il n'est pas un point d'état)
      if(Math.abs(r.width-r.height)<2&&r.width<=14&&parseFloat(c.borderTopLeftRadius)>=r.width*.35&&teinte(rgba(c.backgroundColor)[0])&&!e.closest('.st2-sc,.st2-co-gr'))acc.push('point d’état '+nom(e));
      const bords=['Top','Right','Bottom','Left'].filter(k=>(parseFloat(c['border'+k+'Width'])||0)>=.8&&c['border'+k+'Style']!=='none'&&teinte(rgba(c['border'+k+'Color'])[0]));
      if(bords.length)acc.push('bordure '+bords.join('+').toLowerCase()+' colorée '+nom(e));
      ['::before','::after'].forEach(ps=>{const q=getComputedStyle(e,ps);if(q.content==='none'||q.display==='none')return;const h=parseFloat(q.height)||0,w=parseFloat(q.width)||0;
        if(h>0&&h<=3.5&&w>=Math.min(60,r.width*.5)&&teinte(rgba(q.backgroundColor)[0]))acc.push('liseré '+ps+' '+nom(e))});
    });
    return {cert:[...new Set(cert)],acc:[...new Set(acc)]}});
  ok(!ap.cert.length,id+' : aucune matière certificat (lueur verte ou rouge)'+(ap.cert.length?' : '+ap.cert.slice(0,6).join(' | '):''));
  ok(!ap.acc.length,id+' : le vert et le rouge ne disent qu’un gain ou une perte (ni texte sans chiffre, ni point d’état, ni liseré, ni bordure colorée)'+(ap.acc.length?' : '+ap.acc.slice(0,6).join(' | '):''));
  ok(await p.evaluate(()=>!document.querySelector('#view-stats [title],#view-stats select,#view-stats input,#view-stats textarea')),id+' : aucun title, rien de natif');
}

// 24. Le français et rien de coupé, période par période, rubrique par rubrique.
const lisible=await p.evaluate(async()=>{
  const out=[], pers=['30j','mois','3m','an','tout'];
  const mk=statsMoisDispos().filter(k=>k<todayISO().slice(0,7)).sort().pop();if(mk)pers.push(mk);
  for(const per of pers){
    st2Per(per);await new Promise(r=>setTimeout(r,40));
    for(const id of ['gain','edge','quand','erreurs','comptes']){
      st2Onglet(id);await new Promise(r=>setTimeout(r,20));
      const h=document.getElementById('st2');
      const txt=h.innerText+' '+ST2_TIPS.join(' ').replace(/<[^>]+>/g,' ');
      const faute=(txt.match(/(?:\bà les |sur depuis|dans depuis|de depuis|Dès le début|\b1 (?:trade|journée) font|[0-9] -[0-9]|-\$|NaN|undefined|Infinity|\bnull\b|\[object|[a-zé]\.\.(?!\.))/g)||[]);
      const coupes=[...h.querySelectorAll('*')].filter(e=>{if(e.closest('.st2-nav,.a2-rail,[data-st2-rail],svg'))return false;const c=getComputedStyle(e);if(!e.clientWidth)return false;
        return (c.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)||(c.webkitLineClamp!=='none'&&c.webkitLineClamp&&e.scrollHeight>e.clientHeight+2)}).map(e=>e.textContent.trim().slice(0,40));
      out.push({per,id,faute:[...new Set(faute)],coupes});
    }
    // Le pupitre se lit : le net et la phrase tiennent dans leur colonne, la courbe ne passe pas dessous.
    let pire=0;const h=document.getElementById('st2'),g=h.querySelector('#st2-verdict .st2-s-g'),dr=h.querySelector('#st2-verdict .st2-s-d');
    if(g&&dr){const G=g.getBoundingClientRect(),R=dr.getBoundingClientRect();
      g.querySelectorAll('.st2-net,h2,.st2-s-cmp,.st2-ve-p').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)pire=Math.max(pire,r.right-G.right-1,G.left-r.left-1)});
      const ix=Math.min(G.right,R.right)-Math.max(G.left,R.left),iy=Math.min(G.bottom,R.bottom)-Math.max(G.top,R.top);if(ix>1&&iy>1)pire=Math.max(pire,Math.min(ix,iy))}
    out.push({per,id:'pupitre',faute:[],coupes:[],pire:Math.round(pire*10)/10,mot:(h.querySelector('#st2-verdict .st2-s-mot')||{}).textContent});
  }
  st2Per('30j');st2Onglet('gain');return out;
});
await p.waitForTimeout(1500);
const fautes=lisible.filter(o=>o.faute.length), coupes=lisible.filter(o=>o.coupes.length), pup=lisible.filter(o=>o.id==='pupitre');
ok(!fautes.length,'le français, sur '+lisible.length/6+' périodes × 5 rubriques'+(fautes.length?' : '+fautes.slice(0,4).map(o=>o.per+'/'+o.id+' '+o.faute.slice(0,3).join(' | ')).join(' ; '):''));
ok(!coupes.length,'aucun texte coupé'+(coupes.length?' : '+coupes.slice(0,4).map(o=>o.per+'/'+o.id+' '+o.coupes.slice(0,3).join(' | ')).join(' ; '):''));
ok(pup.every(o=>o.pire<=0),'le pupitre se lit à chaque période (rien sous la courbe)'+(pup.some(o=>o.pire>0)?' : '+pup.filter(o=>o.pire>0).map(o=>o.per+' '+o.pire).join(', '):''));
ok(pup.every(o=>o.mot&&(o.per==='30j'?o.mot==='30 jours':o.per==='3m'?o.mot==='3 mois':o.per==='tout'?o.mot==='Tout':o.per==='an'?/^\d{4}$/.test(o.mot):/^[A-ZÉÛ][a-zéû]+( \d{4})?$/.test(o.mot))),'le mot géant suit la période : '+pup.map(o=>o.per+' → '+o.mot).join(' · '));

// 25. Les performances : toute la page (l'essentiel, la carte et les cinq rubriques) se dessine vite.
// (le meilleur de trois rendus ; une machine chargée par d'autres tests a droit à deux reprises, deux secondes plus tard)
let ms=1e9;
for(let k=0;k<3&&ms>=150;k++){if(k)await p.waitForTimeout(2000);
  ms=Math.min(ms,await p.evaluate(()=>{const l=[];for(let i=0;i<3;i++){window.stEntree=0;void document.getElementById('st2').offsetHeight;const t0=performance.now();renderStats();l.push(performance.now()-t0)}return Math.min(...l)}))}
console.log('rendu de la page :',ms.toFixed(1),'ms');
ok(ms<150,'rendu en moins de 150 ms ('+ms.toFixed(0)+' ms)');
const gros=await p.evaluate(()=>{const d=getUserData(),A=d.accounts,src=A['ST-A-C'],cles=[];
  for(let i=0;i<12;i++){const k='ST-G'+i;const a=JSON.parse(JSON.stringify(src));a.challenge.tv.trades.forEach(t=>t.id='G'+i+'-'+t.id);A[k]=a;cles.push(k)}
  const n=Object.values(A).reduce((s,a)=>s+['challenge','funded'].reduce((x,ph)=>x+((a[ph]&&a[ph].tv&&a[ph].tv.trades)||[]).length,0),0);
  window._st2T=null;void document.getElementById('st2').offsetHeight;let t0=performance.now();window.stEntree=0;renderStats();const froid=performance.now()-t0;
  const l=[];for(let i=0;i<3;i++){void document.getElementById('st2').offsetHeight;t0=performance.now();window.stEntree=0;renderStats();l.push(performance.now()-t0)}
  cles.forEach(k=>delete A[k]);window._st2T=null;renderStats();return {n,froid,chaud:Math.min(...l)}});
console.log('gros carnet :',gros.n,'trades · rendu à froid',gros.froid.toFixed(0),'ms · à chaud',gros.chaud.toFixed(0),'ms');
ok(gros.chaud<200,'gros carnet ('+gros.n+' trades) : rendu en '+gros.chaud.toFixed(0)+' ms');

// 26. Les états vides et les petits échantillons.
const sauve=await p.evaluate(()=>JSON.stringify(getUserData()));
await p.evaluate(()=>{localStorage.setItem('jd-st2',JSON.stringify({per:'2020-01'}));ST2.per='2020-01';ST2.rub='gain';renderStats()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const v=document.querySelector('#st2-verdict');return /Rien (sur|en|dans) /.test(v.textContent)&&v.querySelectorAll('.a2-vide button').length===2&&!document.getElementById('st2-faire')
  &&!!document.querySelector('#st2-gain .st2-vide-r')&&!!document.getElementById('st2-semaine')}),'période vide : « Rien en… », deux périodes à proposer, pas de coach ; le rapport de la semaine reste lisible');
await p.evaluate(()=>st2Onglet('comptes'));
ok(await p.evaluate(()=>!!document.querySelector('#st2-comptes .st2-vide-r button[data-per="tout"]')),'période vide, rubrique Comptes : « Depuis le début » proposé');
await cap('vide_periode');
await p.evaluate(()=>{ST2.per='30j';ST2.rub='gain';st2Garder()});
// Sans relevés : l'essentiel et l'edge se lisent par journée ; les trades « n'ont pas encore parlé ».
await p.evaluate(()=>{const d=getUserData();Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>{if(a[ph]&&a[ph].tv)a[ph].tv.trades=[]}));window._st2T=null;renderStats()});await p.waitForTimeout(200);
const st=await p.evaluate(()=>{const lab=[...document.querySelectorAll('#st2-verdict .st2-ks4 dt')].map(e=>e.textContent.trim());st2Onglet('edge');
  const e=document.getElementById('st2-edge').textContent;st2Onglet('quand');const q=document.getElementById('st2-quand').textContent;st2Onglet('erreurs');const r=document.getElementById('st2-erreurs');
  return {lab,e,q,r:r.textContent,dll:!!r.querySelector('#st2-b-dll'),nb:!!r.querySelector('#st2-b-nb')}});
ok(st.lab[0]==='Espérance par journée'&&st.lab[2]==='Journées vertes','sans relevés : l’essentiel se lit par journée ('+st.lab.join(' · ')+')');
ok(/Tes trades n’ont pas encore parlé/.test(st.e)&&/Tes trades n’ont pas encore parlé/.test(st.q)&&/Tes trades n’ont pas encore parlé/.test(st.r)&&st.dll&&!st.nb,'sans relevés : edge, horaires et erreurs disent ce que les relevés allumeraient ; la perte max du jour se lit quand même');
await cap('sans_trades','#st2-erreurs');
// Un petit échantillon : 6 trades sur 2 journées.
await p.evaluate(s=>{userDataCache=JSON.parse(s);window._st2T=null},sauve);
await p.evaluate(()=>{const d=getUserData(), j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  Object.keys(d.accounts).forEach(k=>delete d.accounts[k]);d.liens=[];
  const tr=[[1,'08:40:00',1,6],[1,'08:55:00',1,-4],[1,'09:10:00',2,5],[2,'08:35:00',1,-6],[2,'08:50:00',1,4],[2,'09:20:00',1,3]].map((x,i)=>({id:'P'+i,sym:'MNQZ6',qty:x[2],sens:'L',ent:21000,sor:21000+x[3],brut:x[3]*2*x[2],date:j(x[0]),t0:x[1],t1:x[1].replace(/:00$/,':40'),sec:40}));
  const jr={};tr.forEach(t=>{jr[t.date]=(jr[t.date]||0)+t.brut-1.3*t.qty});
  d.accounts['P-1']={propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',createdAt:j(10),dailyLoss:500,
    challenge:{target:3000,days:Object.keys(jr).sort().map(dt=>Object.assign(emptyDay(),{date:dt,pl:Math.round(jr[dt]*100)/100,status:'validated',validated:true})),tv:{frais:1.3,trades:tr,fraisJour:{}}},funded:{target:250,days:[]}};
  window._st2T=null;ST2.rub='gain';renderStats()});await p.waitForTimeout(250);
const pe=await p.evaluate(()=>{const v=document.getElementById('st2-verdict');const lec=[...v.querySelectorAll('.st2-ks4 .st2-k-l')].map(e=>e.textContent);
  const tab=document.querySelector('#st2 .st2-nav [data-nav="edge"]');const regu=document.querySelector('#st2-b-regu p.st2-lec').textContent;
  st2Onglet('erreurs');const rep=document.querySelector('#st2-erreurs p.st2-rep').textContent;st2Onglet('edge');const eq=document.querySelector('#st2-b-equation p.st2-lec').textContent;
  return {lec,lab:tab.getAttribute('aria-label'),regu,rep,eq,faire:document.querySelector('#st2-faire .st2-ct.faire').textContent,ech:!!document.querySelector('#st2-b-equation .st2-ech'),
    vert:!!v.querySelector('.st2-ks4 .st2-k-l :is(.st2-up,.st2-dn)'),ton:document.getElementById('st2-edge').classList.contains('t-vide')}});
ok(/^Trop peu de trades pour conclure \(6\)/.test(pe.lec[0])&&/sur 6 trades : à confirmer\.$/.test(pe.lec[1])&&/sur 6 trades : à confirmer\.$/.test(pe.lec[2])&&!pe.vert,'6 trades : l’essentiel ne conclut pas (« '+pe.lec[0]+' », « '+pe.lec[1]+' »), aucune lecture en couleur');
ok(/trop tôt pour juger/.test(pe.lab)&&/Trop peu de trades pour conclure/.test(pe.eq)&&pe.ech&&pe.ton,'le sommaire, Edge : « '+pe.lab+' », la rubrique au ton neutre, l’équation « à confirmer »');
ok(/Trop peu de journées pour juger ta régularité \(2\)/.test(pe.regu),'2 journées : la régularité ne se juge pas');
ok(/il faut 30 trades pour les voir/.test(pe.rep)&&/Rien ne fuit|Garde ta recette/.test(pe.faire),'aucune erreur chiffrée sous 30 trades ; « À faire » ne force rien');
await cap('petit','#st2-verdict');
// Un compte neuf : la page vierge seule.
await p.evaluate(()=>{userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,accounts:{},accounting:{months:[],expenses:[],payouts:[]}}));renderStats()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#st2-vierge')&&!document.querySelector('#st2 .st2-barre')&&document.querySelectorAll('#st2 section').length===1&&document.querySelectorAll('#st2-vierge .st2-vi-b button').length===2),'compte neuf : la page vierge seule');
await cap('vide');
await p.evaluate(s=>{userDataCache=JSON.parse(s);window._st2T=null;renderStats()},sauve);
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/stats2_haut_'+W+'.png'});

// 27. Propreté
ok(!natives.length,'aucune fenêtre native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.join(' | '):''));
await fin();
