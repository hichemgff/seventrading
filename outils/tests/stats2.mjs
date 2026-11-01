// Statistiques (outils/stats/), refaites pour l'ergonomie : l'en-tête, la barre collée (la période, le sommaire), l'essentiel
// en quatre chiffres clés (le pupitre), le mot du coach (À faire / À garder), la carte des séances, puis cinq rubriques l'une
// sous l'autre (Comptes, Argent réel, Edge, Horaires, Erreurs : la nouvelle ordonnance, refonte, étape 2) — une question
// chacune, sa réponse en une phrase, des blocs qui commencent par leur conclusion, le détail qui se déplie ; les trois niveaux
// (refonte, étape 3) : les lectures secondaires et celles du « Pourquoi ? » en rangs repliés (la question et la réponse en vue),
// les lectures sans rien à mesurer nommées dans la ligne grise de leur partie ; les deux signes (refonte, étape 5) : le souligné
// en pointillés des termes du jargon (une définition, une fois par partie) et le ⓘ des explications, la bulle au doigt sans
// minuterie (toucher encore : la fiche du dictionnaire), au clavier et à la souris, 280 caractères au plus.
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
// (refonte, étape 7) La barre selon la largeur : à l'ordinateur, la période et le sommaire en rails ; au téléphone, une seule rangée
// collée (la partie lue ▾, la période ▾) qui ouvre ses feuilles (#st2-fe) — plus aucun rail.
const MOB=W<=640;
const dkVoir=()=>p.evaluate(()=>{const d=document.querySelector('#st2 .st2-dk2');if(d)d.classList.remove('st2-cache')});
const feuille=async q=>{await dkVoir();await p.evaluate(q=>{const f=document.getElementById('st2-fe');if(f&&f._quoi===q)return;document.querySelector('#st2 .st2-dk-'+q).click()},q);await p.waitForTimeout(250)};
const allerPartie=async id=>{if(!MOB){await p.evaluate(id=>document.querySelector('#st2 .st2-nav [data-nav="'+id+'"]').click(),id);return}
  await feuille('somm');await p.evaluate(id=>document.querySelector('#st2-fe [data-nav="'+id+'"]').click(),id)};
const choisirPer=async c=>{if(!MOB){await p.click('.st2-barre [data-per="'+c+'"]');return}
  await feuille('per');await p.evaluate(c=>document.querySelector('#st2-fe [data-per="'+c+'"]').click(),c)};
const perOn=()=>p.evaluate(m=>((m?document.querySelector('#st2 .st2-dk-per .st2-dk-l'):document.querySelector('.st2-barre .a2-rail .on'))||{}).textContent,MOB);
const ouvrirMois=async()=>{if(!MOB){await p.click('.st2-un');return}await feuille('per');await p.evaluate(()=>document.querySelector('#st2-fe [data-mois]').click())};
const BTN_MOIS=MOB?'st2-dk-per':'st2-un';
// La nouvelle ordonnance (refonte, étape 2) : Tes comptes juste après la carte ; « Résultat » fondu dans le pupitre et la carte.
const RUBS=['comptes','argent','edge','quand','erreurs'];
// Les blocs attendus de chaque rubrique avec les données du test (et ceux de la carte des séances, à part) : seulement ceux qui
// ont de quoi mesurer (refonte, étape 3). Les autres ne se dessinent pas : la ligne grise de leur partie les nomme (VIDES).
// (finition, 1er novembre 2026 : combien de temps tient un compte et par taille, sans compte tombé sur la période, lisent depuis le
// début ; leur rang reste, avec la pastille « Depuis le début »)
const BLOCS={comptes:['st2-b-parcompte','st2-b-issues','st2-b-dll','st2-b-firmes','st2-b-vie','st2-b-tailles'],
  argent:['st2-b-payouts','st2-b-renta','st2-b-nature'],edge:['st2-b-equation','st2-b-ls','st2-b-instr','st2-b-frais'],
  quand:['st2-b-horloge','st2-b-hor','st2-b-annonces'],
  erreurs:['st2-b-liste','st2-b-nb','st2-b-perte','st2-b-duree','st2-b-taille','st2-b-disc','st2-b-note','st2-b-paral']};
const BLOCS_CARTE=['st2-b-regu','st2-semaine'];
const VIDES={comptes:[['st2-b-const','la règle de constance (aucun gain à juger)']]};
// Les rangs repliés (refonte, étape 3 : le niveau 3 et les lectures secondaires du niveau 2), avec les données du test.
const RANGS={carte:['st2-b-regu'],comptes:['st2-b-vie','st2-b-tailles'],argent:['st2-b-renta','st2-b-nature'],quand:['st2-b-annonces'],
  erreurs:['st2-b-nb','st2-b-perte','st2-b-duree','st2-b-taille','st2-b-disc','st2-b-note','st2-b-paral']};
// Les ids retirés de « Mes trades » (le registre du cahier) : ils ne reviennent pas.
const RETIRES=['st2-gain','st2-b-courbe','st2-b-recul','st2-b-jours','st2-b-poche','st2-b-firmes-a'];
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
  // (refonte, étape 1) Une séance swing sur un compte de scalping : elle ne compte jamais en Scalping (ni au pupitre, ni
  // dans les comptes un par un, ni par prop firm) ; une séance saisie à la main, sans relevé (le rapprochement) ; et un
  // motif qui passe — 40 trades de revanche à −$50 contre +$23 pour les trades qui suivent, pris 3 minutes plus tard (à froid après
  // la revanche, puis après un gain), sur 8 séances : la revanche fait pire que tes trades à froid ET que tes trades pris après
  // un gain (finition, 1er novembre 2026 : la règle commune l'exige) ; le net de chaque séance reste −$160 (une firme hors du
  // barème : les frais du carnet, 1,30 $ par contrat, le net tombe juste).
  d.accounts['ST-A-C'].challenge.days.push(Object.assign(emptyDay(),{date:dA[2],pl:777,sw:{positions:[{id:'sw-test'}]},status:'validated',validated:true}));
  d.accounts['ST-D-F'].funded.days.push(Object.assign(emptyDay(),{date:j(2),pl:-120,status:'validated',validated:true}));
  const tE=[];dA.slice(0,8).forEach(dt=>{let t=7*3600;const add=(net,gap)=>{t+=gap;const sens=tE.length%2?'S':'L',brut=Math.round((net+1.3)*100)/100;
      tE.push({id:'E'+dt+'-'+tE.length,sym:'MNQZ6',qty:1,sens,ent:21000,sor:sens==='L'?21000+brut/2:21000-brut/2,brut,date:dt,t0:hms(t),t1:hms(t+20),sec:20});t+=20};
    add(-25,0);for(let i=0;i<5;i++)add(-50,20);for(let i=0;i<5;i++)add(23,180)});
  d.accounts['ST-E-C']=mk('Firme Test','challenge',tE);
  window.__E={n:tE.length,swing:dA[2],main:j(2)};
  d.tvFuseau='America/Chicago';
  ensureAccountingShape(d);ensureRiskShape(d);
  // Discipline : 6 jours avec un bilan, dont 3 parfaits ; des horaires de 15:30 à 17:30 pour tous les comptes.
  d.risk.regles=[{id:'r1',label:'Stop posé avant d’entrer',desc:'',accounts:[],jours:[]},{id:'r2',label:'Trader uniquement de 15:30 à 17:30',desc:'',accounts:[],jours:[]}];
  dA.slice(0,6).forEach((iso,i)=>{d.risk.days[iso]=i<3?{checks:{'rule:r1':true,'rule:r2':true},conclusion:'',verdict:'ok',vAuto:true}:{checks:{},conclusion:'Journée moyenne',verdict:'',vAuto:true}});
  window.__copies=tB.length;window.__rev=nRev;
  userDataCache=d;
  // Ouvrir une rubrique pour la mesurer : elle paraît tout de suite, ses entrées jouées. Le texte d'un morceau de HTML.
  window.__txt=h=>{const t=document.createElement('div');t.innerHTML=h;return t.textContent};
  // (refonte, étape 3 : elle ouvre aussi les rangs repliés de la partie, pour en lire les contrôles ; ferme=true les laisse fermés)
  window.__ouvrir=(id,ferme)=>{st2Onglet(id);document.querySelectorAll('#st2 .st2-pl').forEach(e=>e.classList.add('vu','fini'));
    if(!ferme)document.querySelectorAll('#st2-'+id+' .st2-repli:not(.ouv)').forEach(a=>st2RangOuvrir(a.id));
    document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})};
  window.__fermer=()=>document.querySelectorAll('#st2 .st2-repli.ouv').forEach(a=>st2RangBascule(a.id));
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
  // Le sur-trading : le résultat d'une séance selon son nombre de trades (8 séances au moins par groupe), la pire tranche
  // face à la meilleure (st2Tient, k = le nombre de paires de tranches valides).
  const T=[], seance=(k,n,v)=>{for(let i=0;i<n;i++)T.push({cle:'K',date:'2026-10-'+String(k).padStart(2,'0'),s0:1000+i*100,s1:1050+i*100,net:v,qty:1,sec:60})};
  [1,2,3,4,5,6,7,8].forEach(k=>seance(k,1,10));[9,10,11,12,13,14,15,16].forEach(k=>seance(k,5,-4));[17,18].forEach(k=>seance(k,12,1));
  const Dt={T};Dt.mq=st2Marquer(T);
  const SV=st2Surtrading(Dt), g=l=>SV.G.find(o=>o.lib===l)||{};
  R.surtrading=SV.n===18&&SV.min===8&&g('1 trade').n===8&&pres(g('1 trade').esper,10)&&g('4 à 6 trades').n===8&&pres(g('4 à 6 trades').esper,-20)
    &&g('Plus de 10 trades').n===2&&pres(g('Plus de 10 trades').esper,12)&&SV.ok.length===2&&SV.best===g('1 trade')&&SV.pire===g('4 à 6 trades')
    &&pres(SV.moy,4)&&SV.med===5&&!SV.G.some(o=>o.lib==='2 à 3 trades')&&!!SV.R&&SV.R.seuil===2&&SV.R.niveau==='confirmer'&&pres(SV.R.d,-30);
  R.rang=T.filter(t=>t.date==='2026-10-17').map(t=>t.rang).join(',')==='1,2,3,4,5,6,7,8,9,10,11,12';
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
    &&pres(c('K4').part,60)&&c('K4').depuis==='2026-10-01'&&c('K4').n===2&&c('K8').dessus&&pres(c('K8').part,60)
    // (finition, 1er novembre 2026 : sans règle connue, le repère de 50 % — K4, 60 %, est au-dessus ; K8, 20 points au-dessus des 40 %
    // de sa règle, passe avant lui)
    &&c('K4').dessus&&c('K4').seuil===50&&c('K3').seuil===50&&c('K2').seuil===null;
  R.constanceTxt=C.map(o=>o.cle+':'+Math.round(o.part)+(o.dessus?'!':'')).join(' ');
  // Les seuils d'échantillon : « à confirmer » sous 30 trades, 20 journées ou séances.
  R.ech=/à confirmer/.test(st2EchHTML(29,'trade'))&&st2EchHTML(30,'trade')===''&&/à confirmer/.test(st2EchHTML(19,'journée'))&&st2EchHTML(20,'journée')===''
    &&/à confirmer/.test(st2EchHTML(19,'séance'))&&st2EchHTML(20,'séance')===''&&ST2_SEUIL.trade.join()==='10,30'&&ST2_SEUIL.journee.join()==='5,20';
  // Le verdict d'une rubrique sous son seuil : l'edge ne se juge pas sur 5 trades.
  const T5=[10,-5,8,-12,3].map((v,i)=>({net:v})), D5={B:{sur:'sur les 30 derniers jours',code:'30j'},T:T5,ET:st2Edge(T5.map(t=>t.net)),EJ:st2Edge([4]),J:[{v:4}],cts:{fuites:[],forces:[],pistes:[],tous:[]}};
  const V5=st2RubVerdict(D5,'edge');
  R.verdictSeuil=V5.ton==='vide'&&/trop peu de trades pour juger/.test(V5.rep)&&V5.court==='trop tôt pour juger';
  return R});
ok(M.edge,'edge : réussite 40 %, gain / perte moyens 150 / 75, ratio 2, équilibre 33 %, profit factor 2, espérance 30, recul 100, concentration');
ok(M.ident,'l’équation se tient : réussite × gain moyen − échec × perte moyenne = espérance');
ok(M.sansPerte&&M.sansGain,'sans perte : profit factor ∞, équilibre 0 % ; sans gain : profit factor 0');
ok(M.quart,'régularité : Q1 3,25 · médiane 5,5 · Q3 7,75 · écart-type 3,03 sur 1…10');
ok(M.reculRattrape,'plus gros recul : 130 du 1er au 3e jour, rattrapé en 2 journées, 4 journées sous le sommet');
ok(M.reculOuvert&&M.reculDebut,'recul pas encore rattrapé (il reste 80) ; recul dès le début de la période (il reste 70)');
ok(M.surtrading&&M.rang,'sur-trading : 1 trade +10 / séance, 4 à 6 trades −20 (l’écart tient : à confirmer), plus de 10 trades trop peu (2 séances), 4 trades en moyenne ; rang 1…12');
ok(M.durees,'durées : médiane 1 min pour un gagnant, 5 min pour un perdant (×5), trades rangés par durée');
ok(M.tailles,'taille : 3 trades pris après une perte, 1 plus gros (−$30), résultat par nombre de contrats');
ok(M.dll,'perte max du jour : 90 % frôlée (résultat), 104 % dépassée au pire point de la séance, hors période et à venir ignorés');
ok(M.regle,'règle de constance du comparateur : 40 % (évaluation), 40 % (cohérence du financé), aucune chez Apex intraday, inconnue sans formule'+(M.regle?'':' : '+M.regleTxt));
ok(M.constance,'constance : comptes au-dessus de leur règle d’abord, financé depuis son dernier payout, cramé / une seule journée / en perte exclus ('+M.constanceTxt+')');
ok(M.ech,'seuils d’échantillon : « à confirmer » sous 30 trades, 20 journées ou séances ; conclusion dès 10 trades, 5 journées');
ok(M.verdictSeuil,'l’edge ne se juge pas sous 10 trades : « trop tôt pour juger », ton neutre (ni vert, ni rouge, ni l’orange de l’équilibre)');

// 0 bis. Des conclusions qui tiennent (refonte, étape 1) : la règle commune st2Tient sur des listes faites à la main, puis
// chaque conclusion du moteur sur un D construit (les horaires, la Discipline, la perte max du jour posés à la main), et le
// verdict de l'essentiel.
const CT=await p.evaluate(()=>{
  const R={}, pres=(a,b,e)=>a!=null&&Math.abs(a-b)<=(e||0.01), dt=i=>'2026-10-'+String(1+i).padStart(2,'0');
  const L=(vals,ns,cle)=>vals.map((v,i)=>({net:v,n1:v,copies:1,cle:cle||'K',date:dt(i%ns)}));
  const alt=(n,m,e)=>Array.from({length:n},(_,i)=>m+(i%2?e:-e));
  // z = écart / erreur-type (variances d'échantillon) ; l'échantillon (10 trades sur 5 séances dans chaque groupe)
  const a1=[1,2,3,4,5,6,7,8,9,10].map(v=>-v), b1=[1,2,3,4,5,6,7,8,9,10], se1=Math.sqrt(st2Quart(a1).sd**2/10+st2Quart(b1).sd**2/10);
  const T1=st2Tient(L(a1,5),L(b1,5,'J'),{k:1});
  R.z=pres(T1.d,-11)&&pres(T1.se,se1,1e-6)&&pres(T1.z,-11/se1,1e-6)&&T1.niveau==='confirmer';
  R.ech=st2Tient(L(a1.slice(0,9),5),L(b1,5,'J'),{k:1}).niveau===null&&st2Tient(L(a1,4),L(b1,5,'J'),{k:1}).niveau===null;
  // les niveaux : 30 cas de chaque côté, l'écart réglé pour un z donné ; le seuil suit le nombre de groupes regardés (k)
  const b30=alt(30,0,10), se30=Math.sqrt(2*st2Quart(b30).sd**2/30), niv=(z,k)=>st2Tient(L(alt(30,z*se30,10),6),L(b30,6,'J'),{k}).niveau;
  const nv=[niv(-2.2,1),niv(-2.7,1),niv(-2.7,6),niv(-3.0,4),niv(-3.2,4),niv(-0.5,1)];
  R.niveaux=nv.join()==='confirmer,solide,surveiller,confirmer,solide,';R.nivTxt=nv.map(x=>x||'aucun').join(' · ');
  R.seuils=[1,2,3,4,5,6,10,11,24,25,48,49,100].map(st2ZSeuil).join()==='2,2.4,2.4,2.6,2.6,2.8,2.8,3.1,3.1,3.3,3.3,3.5,3.5';
  // un écart qui ne tient qu'à un seul trade ; un écart qui ne vient que du nombre de copies (la part d'un compte, n1)
  const U=st2Tient(L(alt(29,-2,0.1).concat([-60]),6),L(alt(30,-2,0.1),6,'J'),{k:1});
  R.unSeul=U.niveau===null&&U.rob===false&&U.ecart&&U.ech;
  const v=alt(30,-5,1), cA=v.map((x,i)=>({net:2*x,n1:x,copies:2,cle:'K',date:dt(i%6)})), cB=v.map((x,i)=>({net:x,n1:x,copies:1,cle:'J',date:dt(i%6)}));
  const Cn=st2Tient(cA,cB,{k:1});
  R.copies=Cn.niveau===null&&Math.abs(Cn.z)>10&&st2Tient(cA.map(x=>Object.assign({},x,{copies:1})),cB,{k:1}).niveau==='solide';
  // Un D construit : des trades (séances de 10:00, heure de Chicago, un trade toutes les gap + 60 s).
  const mkD=(T,o)=>{o=o||{};T.forEach(t=>{if(t.net1==null)t.net1=t.net;if(t.n1==null)t.n1=t.net;t.copies=t.copies||1;t.qty=t.qty||1;t.sens=t.sens||'L';t.rac=t.rac||'MNQ';t.sec=t.sec||60;
      if(t.s1==null)t.s1=t.s0+60;if(t.pSec==null)t.pSec=t.s0+7*3600});
    const D={vierge:false,periodeVide:false,monde:'reel',B:{sur:'sur les 30 derniers jours',code:'30j',de:'2026-10-01',a:'2026-10-31'},auj:'2026-10-31',T,Tc:T,nTall:T.length,
      data:{accounts:o.accounts||{}},S:{},R:null,G:{},J:o.J||[],_dll:{L:[],proche:[],dep:[],comptes:0,pire:null},_dsc:o.dsc||{},
      _hor:o.hor||{ins:[],hors:[],sans:T.length,n:0,oI:st2Lot([]),oH:st2Lot([]),fens:[]}};
    D.mq=st2Marquer(T);D.EJ=st2Edge(D.J.map(j=>j.v));D.cts=st2Coach(D);return D};
  const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ')};
  const ses=(i,vals,gaps)=>{let s=36000;return vals.map((x,k)=>{if(k)s+=(gaps&&gaps[k-1]!=null?gaps[k-1]:200)+60;return {cle:'K',date:dt(i),s0:s,s1:s+60,net:x}})};
  const pm=(i,e)=>i%2?e:-e;
  // 1. La revanche face aux trades à froid : pire → le chiffre en excès ; pas pire → « ne font pas pire ».
  const Ta=[];for(let i=0;i<12;i++)Ta.push(...ses(i,[-5,-30+pm(i,2),-2+pm(i,1),-2-pm(i,1)],[30,200,200]));
  const Da=mkD(Ta), ra=Da.cts.tous.find(c=>c.id==='revanche'), La=Da.lec.revanche.R, ha=txt(st2PerteBloc(Da));
  R.revanche=!!ra&&st2Passe(ra)&&ra.fig.v===st2M((La.ma-La.mb)*La.na)&&ra.fig.u==='perdus en plus face à tes trades à froid'&&/te coûtent/.test(ha)&&!/c’est la revanche qui coûte/.test(ha);
  const Tb=[];for(let i=0;i<12;i++)Tb.push(...ses(i,[-5,-2+pm(i,1),-30+pm(i,2),-30-pm(i,2)],[30,200,200]));
  const Db=mkD(Tb), hb=txt(st2PerteBloc(Db));
  R.revanchePas=!Db.cts.tous.some(c=>c.id==='revanche')&&/ne font pas pire/.test(hb)&&!/c’est la revanche qui coûte/.test(hb);
  // 2. La place du trade : le 1er gagne, la suite perd → « Arrête-toi à 1 trade » ; le 1er perd aussi → jamais.
  const Tc=[];for(let i=0;i<10;i++)Tc.push(...ses(i,[20+pm(i,1),-10+pm(i,1),-10-pm(i,1),-10+pm(i,1)]));
  const Dc=mkD(Tc), rc=Dc.cts.tous.find(c=>c.id==='rang');
  R.rangGagne=!!rc&&st2Passe(rc)&&rc.k===2&&rc.action==='Arrête-toi à 1 trade par séance.'&&rc.fig.v===st2M(st2Sum(Tc.filter(t=>t.rang>1),t=>t.net));
  const Td=[];for(let i=0;i<10;i++)Td.push(...ses(i,[-10+pm(i,1),-10-pm(i,1),-10+pm(i,1),-10-pm(i,1)]));
  const Dd=mkD(Td), hd=txt(st2NbBloc(Dd)), td=txt(st2ListeBloc(Dd))+' '+txt(st2FaireHTML(Dd))+' '+Dd.cts.tous.map(c=>c.action||'').join(' ');
  R.rangPerd=!Dd.cts.tous.some(c=>c.id==='rang')&&/Tu perds dès ton 1er trade/.test(hd)&&!/Arrête-toi à/.test(td+' '+hd);
  // 3. Un instrument à plus de 80 % de tes trades : son résultat est celui de ton trading.
  const Te=[];for(let i=0;i<10;i++)Te.push(...ses(i,[-5,-4,-6,-5,i<7?5:-5]).map((t,k)=>Object.assign(t,{rac:k===4&&i<7?'MES':'MNQ'})));
  const De=mkD(Te), he=txt(st2InstrBloc(De));
  R.instr=!De.cts.tous.some(c=>c.id==='contrat')&&/Tu trades surtout le MNQ \(86\s%\) : son résultat est celui de ton trading/.test(he)&&!/MNQ te coûte/.test(he);
  // 4. La taille par contrat : des trades plus gros, au même résultat par contrat, ne coûtent rien de plus.
  const Tf=[];for(let i=0;i<10;i++)Tf.push(...ses(i,[-5.5,-4.5,-22,-18]).map((t,k)=>Object.assign(t,{qty:k<2?1:4})));
  const Df=mkD(Tf), hf=txt(st2TailleBloc(Df));
  R.taille=!Df.cts.tous.some(c=>c.id==='taille')&&/Par contrat, ta taille ne change pas nettement ton résultat/.test(hf)&&!/meilleure taille/i.test(hf+' '+txt(st2ListeBloc(Df)));
  // 5. Hors de tes horaires, pas pire que dedans : « tu perds autant ».
  const Tg=[];for(let i=0;i<10;i++)Tg.push(...ses(i,[-7,-5,-6,-3,-5,-4]));
  const ins=Tg.filter((t,k)=>k%6<3), hors=Tg.filter((t,k)=>k%6>=3);
  const Dg=mkD(Tg,{hor:{ins,hors,sans:0,n:Tg.length,oI:st2Lot(ins),oH:st2Lot(hors),fens:['15:30 → 17:30']}}), hg=txt(st2HorDscBloc(Dg));
  R.hors=!Dg.cts.tous.some(c=>c.id==='hors')&&/Dans tes horaires ou en dehors, tu perds autant/.test(hg);
  // 6. Sous 8 jours, les jours d'annonce et les jours parfaits se décrivent.
  const md=window.macroDe;
  try{window.macroDe=iso=>+iso.slice(8)<=5?['cpi']:[];
    const Jf=Array.from({length:25},(_,i)=>({iso:dt(i),v:i<5?50+pm(i,5):-20+pm(i,2),n:1,t:0})), Jf2=Jf.map((j,i)=>i<5?Object.assign({},j,{v:-80+pm(i,5)}):j);
    const Dh=mkD([],{J:Jf}), Dh2=mkD([],{J:Jf2}), h1=txt(st2AnnoncesBloc(Dh)), h2=txt(st2AnnoncesBloc(Dh2));
    R.annonces=!Dh.cts.tous.some(c=>c.id==='annonce')&&!Dh2.cts.tous.some(c=>c.id==='annonce')&&/Sur tes 5 jours d’annonce/.test(h1+h2)&&!/te réussissent|te coûtent/.test(h1+' '+h2);
  }finally{window.macroDe=md}
  const Jp=Array.from({length:21},(_,i)=>({iso:dt(i),v:i<3?77+pm(i,3):-90+pm(i,5),n:1,t:0})), dsc={};Jp.forEach((j,i)=>{dsc[j.iso]=i<3?'parfait':'sans'});
  const Dp=mkD([],{J:Jp,dsc}), hp=txt(st2DiscBloc(Dp));
  R.parfaits=!Dp.cts.tous.some(c=>c.id==='parfait')&&/3 jours parfaits, sur tes 21 jours tradés : /.test(hp)&&!/de mieux que les autres/.test(hp);
  // 7. Plusieurs comptes le même jour : séance par séance (le jour à deux comptes n'est pas deux fois plus cher).
  const A1={challenge:{days:[]},funded:{days:[]}}, A2={challenge:{days:[]},funded:{days:[]}};
  for(let i=0;i<20;i++){A1.challenge.days.push({date:dt(i),pl:-10+pm(i,1),status:'validated'});if(i>=10)A2.challenge.days.push({date:dt(i),pl:-10-pm(i,1),status:'validated'})}
  const hm=txt(st2ParalBloc(mkD([],{accounts:{A1,A2}})));
  R.paral=/Une séance vaut à peu près autant, que tu mènes un compte ou plusieurs/.test(hm)&&!/te coûte/.test(hm);
  // 8. La règle d'arrêt : son seuil suit ses heures candidates (10 quarts d'heure : 2,8 au lieu de 2).
  const Ti=[];for(let i=0;i<8;i++)for(let k=0;k<10;k++){const ps=15*3600+k*900;Ti.push({cle:'K',date:dt(i),s0:ps-7*3600,pSec:ps,net:(ps<16*3600?2:-2)+((i+k)%2?8:-8)})}
  const Di=mkD(Ti), LA=Di.lec.arret, A=LA.A;
  if(A){const R1=st2Tient(Ti.filter(t=>t.pSec>=A.k),Ti.filter(t=>t.pSec<A.k),{k:1});
    R.arret=A.kc===10&&LA.R.seuil===st2ZSeuil(A.kc)&&LA.R.seuil===2.8&&!LA.ok&&!Di.cts.fuites.some(c=>c.id==='arret')&&st2Passe(R1);
    R.arretTxt=A.kc+' heures essayées, z '+LA.R.z.toFixed(2)+', '+(LA.R.niveau||'aucun')+' (k = 1 : '+R1.niveau+')'}
  else{R.arret=false;R.arretTxt='aucune heure'}
  // 9. Le verdict : le titre suit la table ; « mieux par trade » seulement avec un niveau.
  const tr=(n,nd,m,e,mo)=>Array.from({length:n},(_,i)=>({net:m+pm(i,e),n1:m+pm(i,e),copies:1,cle:'K',date:'2026-'+mo+'-'+String(1+(i%nd)).padStart(2,'0')}));
  const jo=T=>{const by={};T.forEach(t=>{by[t.date]=(by[t.date]||0)+t.net});return Object.keys(by).sort().map(iso=>({iso,v:by[iso],n:1,t:1}))};
  const Dv=(T,T0)=>{const J=jo(T),J0=jo(T0),D={B:{code:'30j',sur:'sur les 30 derniers jours',lib:'les 30 derniers jours',prec:{lib:'les 30 jours d’avant',aux:'aux 30 jours d’avant'}},T,T0,J,J0};
    D.ET=st2Edge(T.map(t=>t.net));D.ET0=st2Edge(T0.map(t=>t.net));D.EJ=st2Edge(J.map(j=>j.v));D.EJ0=st2Edge(J0.map(j=>j.v));D.court0=D.EJ0.n>0&&D.EJ0.n<5;return D};
  const D1=Dv(tr(200,20,-2,0.5,'10'),tr(40,8,-6,0.5,'09')), V1=st2Verdict(D1), D2=Dv(tr(200,20,-5,30,'10'),tr(39,8,-7.9,30,'09')), V2=st2Verdict(D2);
  const D3=Dv(tr(200,20,-5,30,'10'),tr(6,6,-7.9,30,'09')), V3=st2Verdict(D3), V4=st2Verdict(Dv(tr(80,8,5,2,'10'),[]));
  // (finition, 1er novembre 2026) La tuile 1 bouge sans écart net : « un peu moins qu'avant …, pas encore assez pour le dire » ;
  // « à peu près autant » seulement quand elle ne bouge pas (moins de $1 d'écart).
  const D5=Dv(tr(200,20,-5,30,'10'),tr(40,8,-5.4,30,'09')), V5=st2Verdict(D5);
  const X=(D,a)=>st2M(a?D.ET0.esper:D.ET.esper,true);
  R.verdict=V1.titre==='Mieux par trade, moins bien au total.'&&V1.dN==='moins'&&V1.dE==='mieux'&&V1.phrase==='Chaque trade te coûte moins ('+X(D1)+' contre '+X(D1,1)+'), mais tu en as pris 200 contre 40.'
    &&V2.titre==='Tu recules.'&&V2.dN==='moins'&&V2.dE==='egal'&&V2.phrase==='Ton P&L baisse de '+st2M(Math.abs(st2R(D2.EJ.net)-st2R(D2.EJ0.net)))+' : tu as pris 200 trades contre 39, et un trade te coûte un peu moins qu’avant ('+X(D2)+' contre '+X(D2,1)+'), pas encore assez pour le dire.'
    &&V5.titre==='Tu recules.'&&V5.dE==='egal'&&V5.phrase==='Ton P&L baisse de '+st2M(Math.abs(st2R(D5.EJ.net)-st2R(D5.EJ0.net)))+' : tu as pris 200 trades contre 40, et un trade te coûte à peu près autant qu’avant ('+X(D5)+' contre '+X(D5,1)+').'
    &&V3.titre==='Tu recules.'&&V3.dE==='impossible'&&/avant, trop peu de trades relevés \(6\) pour comparer un trade\.$/.test(V3.phrase)
    &&V4.titre==='Tu gagnes.'&&V4.rien==='Rien à comparer'&&/^\+\$400 en 8 jours tradés, 8 verts\.$/.test(V4.phrase);
  R.verdictTxt=[V1,V2,V3,V4,V5].map(x=>x.titre+' '+x.phrase).join(' | ');
  return R});
ok(CT.z&&CT.ech,'st2Tient : z = écart / erreur-type (variances d’échantillon) ; aucun niveau sous 10 trades ou sous 5 séances');
ok(CT.niveaux&&CT.seuils,'st2Tient : « à confirmer » au seuil, « solide » au seuil + 0,5 sur 30 cas, le seuil suit le nombre de groupes regardés ('+CT.nivTxt+')');
ok(CT.unSeul,'un écart qui ne tient qu’à un seul trade : pas de niveau');
ok(CT.copies,'un écart qui ne vient que du nombre de copies (comptes linkés) : pas de niveau');
ok(CT.revanche&&CT.revanchePas,'la revanche face aux trades à froid : son chiffre en excès ; pas pire que la base, « ne font pas pire » (jamais « c’est la revanche qui coûte »)');
ok(CT.rangGagne&&CT.rangPerd,'la place du trade : « Arrête-toi à 1 trade » quand le 1er gagne ; quand il perd aussi, « Tu perds dès ton 1er trade » et jamais « Arrête-toi à »');
ok(CT.instr,'un instrument à plus de 80 % : « son résultat est celui de ton trading », jamais « Le MNQ te coûte »');
ok(CT.taille,'la taille par contrat : plus gros au même résultat par contrat ne coûte rien de plus ; jamais « ta meilleure taille »');
ok(CT.hors,'hors de tes horaires, pas pire que dedans : « tu perds autant », pas de constat');
ok(CT.annonces&&CT.parfaits,'sous 8 jours, les jours d’annonce et les jours parfaits se décrivent (ni « te réussissent », ni « te coûtent »)');
ok(CT.paral,'plusieurs comptes le même jour : comparé séance par séance');
ok(CT.arret,'la règle d’arrêt : son seuil suit ses heures candidates ('+CT.arretTxt+')');
ok(CT.verdict,'le verdict suit la table : '+CT.verdictTxt);

await allerStats();

// 0 ter. Des chiffres qui se rejoignent (refonte, étape 1) : un trade = une décision, son argent = toutes ses copies ; la
// mémoire de st2Trades n'est jamais touchée ; le P&L de référence rejoint chaque découpage (les contrôles 1, 2, 3, 5 et 9).
const DEC=await p.evaluate(()=>{
  window._st2T=null;const d=getUserData();st2Trades(d);const avant=JSON.stringify(window._st2T);
  window.stEntree=0;renderStats();renderStats();const apres=JSON.stringify(window._st2T);
  const t=st2Trades(d), G=st2Groupes(d), dec=st2Decisions(t.Tc,G), cle=x=>st2DecCle(x,G), par={};
  t.Tc.forEach(c=>{const k=cle(c);(par[k]=par[k]||[]).push(c)});
  return {memo:avant===apres&&t.T.every(x=>x.rang===undefined&&x.rev===undefined),n:t.T.length===dec.length,cles:t.T.map(cle).sort().join()===dec.map(cle).sort().join(),
    net:dec.every(x=>{const cp=par[cle(x)]||[];return cp.length===x.copies&&Math.abs(cp.reduce((s,c)=>s+c.net,0)-x.net)<0.005&&Math.abs(x.n1-x.net/x.copies)<1e-9}),
    copies:dec.filter(x=>x.copies>1).length}});
ok(DEC.n&&DEC.cles,'st2Decisions : les mêmes décisions que st2Trades (mêmes clés, même nombre)');
ok(DEC.net&&DEC.copies>0,'une décision : son net = la somme de ses copies, n1 = sa part par compte ('+DEC.copies+' décisions copiées)');
ok(DEC.memo,'la mémoire de st2Trades (window._st2T) est identique avant et après deux rendus : ses trades ne sont jamais marqués');
const RAP=await p.evaluate(()=>{
  const D=window._st2D, X=D.rap, ref=D.EJ.net, un=x=>Math.abs(x-ref)<=1, C=st2CarteDonnees(D), A=st2Arg(D);
  const nb=s=>{const m=String(s||'').replace(/\s/g,'').match(/([−+-]?)\$([\d,]+(?:\.\d+)?)/);if(!m)return null;const v=parseFloat(m[2].replace(/,/g,''));return m[1]==='−'||m[1]==='-'?-v:v};
  const pup=+document.querySelector('#st2-verdict .st2-net').dataset.v;
  // la séance swing de test : elle compterait 777 $ de trop si Tes comptes ne suivaient pas la règle du P&L
  const acc=getUserData().accounts['ST-A-C'], sw=acc.challenge.days.find(x=>x.sw);
  const sumL=l=>l.reduce((s,o)=>s+o.net,0), parS={L:0,S:0}, parR={}, parRg={};
  D.T.forEach(t=>{parS[t.sens==='L'?'L':'S']+=t.net;parR[t.rac]=(parR[t.rac]||0)+t.net;parRg[t.rang]=(parRg[t.rang]||0)+t.net});
  const H=st2Heures(D,3600), som=o=>Object.values(o).reduce((s,v)=>s+v,0);
  const ch=[...document.querySelectorAll('#st2-b-frais .st2-cas-n>div')].map(e=>({lab:e.querySelector('em').textContent,v:e.querySelector('b').textContent}));
  const vch=l=>(ch.find(x=>x.lab.startsWith(l))||{}).v;
  // Argent réel : les quatre chiffres
  const ks=[...document.querySelectorAll('#st2-argent .st2-rub-ks .st2-k')].map(k=>({l:k.querySelector('dt').textContent.trim(),v:nb(k.querySelector('dd').textContent)}));
  const kv=l=>(ks.find(x=>x.l===l)||{}).v;
  // (refonte, étape 2) ce que montre la page, ligne par ligne, au format du moteur : le total de la carte, ses semaines, la
  // rangée « Par jour de la semaine », « Sur tes comptes » d'Argent réel, Tes comptes un par un (dépliés), la colonne « P&L de
  // trading » de Par prop firm. Chaque montant affiché est celui du moteur ; leurs sommes rejoignent le P&L de référence.
  const mob=st2Mobile(), fm=v=>mob?st2Ks(v):st2M(v,true), tx=s=>[...document.querySelectorAll(s)].map(e=>e.textContent.trim());
  if(ST2.cptTout!==1&&document.querySelector('#st2-b-parcompte .st2-pc-pied button'))st2CptTout();
  const semL=C.L.filter(r=>r.n), pcs=[...D.F.comptes].filter(o=>o.nS), fir=D.F.firmes.filter(f=>f.nS);
  const dom={tot:tx('#st2-carte .st2-hnt>b').join()===fm(sumL(C.pied)),
    sem:tx('#st2-carte .st2-hsem>b').join()===semL.map(r=>fm(r.net)).join()&&sumL(semL)===sumL(C.L),
    pied:tx('#st2-carte .st2-hpc>b').join()===C.pied.map(o=>o.n?fm(o.net):'—').join(),
    surComptes:un(kv('P&L de trading')),
    parCompte:pcs.length===D.F.comptes.filter(o=>o.nS).length&&tx('#st2-b-parcompte .st2-pc-v').filter(x=>x!=='—').sort().join()===pcs.map(o=>st2M(o.net,true)).sort().join()&&un(sumL(pcs)),
    firmes:tx('#st2-b-firmes .st2-pf2-t>b').filter(x=>x!=='—').sort().join()===fir.map(f=>fm(f.net)).sort().join()&&un(sumL(fir))};
  // contrôle 6 : une prop firm n'a qu'une ligne dans la page, avec son P&L de trading et son argent réel (le même bloc)
  const lignesPF=[...document.querySelectorAll('#st2 .st2-pf2-r,#st2 .st2-pf-r,#st2 .sta-f')], noms=lignesPF.map(l=>(l.querySelector('.st2-pf2-n>b,.st2-pf-n>b,.sta-f-n>span')||{}).textContent);
  const c6={un:new Set(noms).size===noms.length,bloc:lignesPF.every(l=>!!l.closest('#st2-b-firmes'))&&!document.getElementById('st2-b-firmes-a'),
    titre:[...document.querySelectorAll('#st2 .st2-bloc h3')].filter(h=>/Par prop firm/.test(h.textContent)).length===1,
    deux:lignesPF.every(l=>!!l.querySelector('.st2-pf2-t')&&!!l.querySelector('.st2-pf2-a'))};
  const pocheP=nb((document.querySelector('#st2-verdict .st2-poche b')||{}).textContent);
  return {ref,c1:{pup:un(pup),carte:un(sumL(C.L))&&un(sumL(C.pied)),poche:A&&un(A.trading),comptes:un(sumL(D.F.comptes)),firmes:un(sumL(D.F.firmes)),
      swing:!!sw&&st2SeanceCompte(sw,D.B,D.auj)===''&&sw.date>=D.B.de},dom,c6,
    c2:{ls:Math.abs(parS.L+parS.S-X.trades)<=1,instr:Math.abs(som(parR)-X.trades)<=1,heures:Math.abs(H.L.reduce((s,o)=>s+o.net,0)-X.trades)<=1,
      places:Math.abs(som(parRg)-X.trades)<=1,tc:Math.abs(D.Tc.reduce((s,t)=>s+t.net,0)-X.trades)<=0.01,chaine:vch('Tes trades relevés')===st2M(X.trades,true)},
    c3:{somme:Math.abs(X.trades+X.ecart+X.sansReleve.net-ref)<=1,sans:X.sansReleve.n>=1,chaine:vch('Séances sans relevé ('+X.sansReleve.n+')')===st2M(X.sansReleve.net,true)
      &&vch('P&L de la période')===st2M(ref,true)&&(Math.abs(X.ecart)>=1?vch('Écart entre tes séances et tes relevés')===st2M(X.ecart,true):!vch('Écart'))},
    c5:ks.length===4&&Math.abs(kv('Payouts reçus')+kv('Dépenses')-kv('Dans ta poche'))<=1&&pocheP!=null&&Math.abs(pocheP-kv('Dans ta poche'))<=0.01,
    txt:'P&L '+st2M(ref,true)+' = trades relevés '+st2M(X.trades,true)+' + écart '+st2M(X.ecart,true)+' + '+X.sansReleve.n+' séance(s) sans relevé '+st2M(X.sansReleve.net,true),
    tot:document.querySelectorAll('#st2-b-ls .st2-tot,#st2-b-instr .st2-tot').length}});
ok(Object.values(RAP.c1).every(Boolean),'contrôle 1 : le P&L du pupitre ('+RAP.ref.toFixed(2)+') = la carte = « Sur tes comptes » d’Argent réel = la somme de tes comptes = la somme par prop firm ; la séance swing de test ne compte pas '+JSON.stringify(RAP.c1));
ok(Object.values(RAP.dom).every(Boolean),'contrôle 1, à l’écran : le total de la carte, ses semaines, « Par jour de la semaine », « Sur tes comptes », Tes comptes un par un et la colonne « P&L de trading » de Par prop firm montrent les chiffres du moteur '+JSON.stringify(RAP.dom));
ok(Object.values(RAP.c6).every(Boolean),'contrôle 6 : une seule « Par prop firm », une ligne par firme, son P&L de trading et son argent réel dans le même bloc '+JSON.stringify(RAP.c6));
ok(Object.values(RAP.c2).every(Boolean),'contrôle 2 : long + short = les instruments = les heures = les places du trade = « Tes trades relevés » '+JSON.stringify(RAP.c2));
ok(Object.values(RAP.c3).every(Boolean),'contrôle 3 : '+RAP.txt+' — la chaîne de « Du brut au net » '+JSON.stringify(RAP.c3));
ok(RAP.c5,'contrôle 5 : Payouts reçus − Dépenses = Dans ta poche, dans Argent réel et au pupitre');
ok(RAP.tot===2,'long ou short et par instrument finissent par « = … sur tes trades relevés » (leur total diffère du P&L)');
// Le verdict sur la page : son titre suit la table, sa bulle cite la tuile 1 et son « avant » au caractère près, la
// couverture dit « (N avant) » ; chaque chiffre clé compare sa valeur à la même base que lui (contrôle 9).
const VP=await p.evaluate(()=>{const D=window._st2D, v=document.getElementById('st2-verdict'), t=v.querySelector('h2.st2-ve-v .st2-tt-t');
  const tip=t?window.__txt(ST2_TIPS[+t.getAttribute('data-st')]):'', k1=v.querySelector('dl.st2-ks4>.st2-k');
  const val=((k1.querySelector('dd b')||{}).textContent||'').trim(), av=((k1.querySelector('.st2-av')||{}).textContent||'').replace(/^.*avant\s*:?\s*/,'').trim(), V=st2Verdict(D);
  return {titre:v.querySelector('h2.st2-ve-v').textContent,attendu:V.titre,val,av,cite:V.rien||V.dE==='impossible'||(!!val&&!!av&&tip.includes(val)&&tip.includes(av)),
    cov:!D.T0.length||v.querySelector('.st2-cov').textContent.includes('('+D.T0.length+' avant)'),mieux:!/Mieux par|moins bien par/.test(V.titre)||st2Passe(V.Re)}});
ok(VP.titre===VP.attendu&&VP.cite&&VP.cov&&VP.mieux,'contrôle 4 : le verdict « '+VP.titre+' » ; sa bulle cite la tuile 1 ('+VP.val+') et son « avant » ('+VP.av+') au caractère près ; la couverture dit « (N avant) »');
const K9=await p.evaluate(()=>{const D=window._st2D, cel=[...document.querySelectorAll('#st2-verdict dl.st2-ks4>.st2-k')];
  const num=s=>{s=String(s||'').replace(/\s/g,'');let m=s.match(/([−+-]?)\$([\d,]+(?:\.\d+)?)/);if(m){const x=parseFloat(m[2].replace(/,/g,''));return m[1]==='−'||m[1]==='-'?-x:x}
    m=s.match(/([−+-]?)(\d+(?:,\d+)?)/);if(!m)return null;const x=parseFloat(m[2].replace(',','.'));return m[1]==='−'||m[1]==='-'?-x:x};
  const L=cel.map(c=>{const dl=c.querySelector('.st2-dl'), i=dl&&dl.querySelector('i'), av=dl&&dl.querySelector('.st2-av');
    return {val:num((c.querySelector('dd b')||{}).textContent),d:i&&/[▲▼]/.test(i.textContent)?num(i.textContent.replace(/[▲▼]/g,'')):null,av:av?num(av.textContent.replace(/^.*avant/,'')):null,txt:dl?dl.textContent:''}});
  const okL=L.every(o=>o.d==null||o.av==null||o.val==null||Math.abs(o.val-o.av-o.d)<=(Math.abs(o.val)>=100||Math.abs(o.av)>=100?1:0.011));
  const dd=L[3], ddAv=D.EJ0&&D.EJ0.dd?st2R(-D.EJ0.dd):0;
  // (finition, 1er novembre 2026) Une baisse qui court du 1er jour à aujourd'hui, face à une période d'avant qui a fini elle aussi à
  // son plus bas : pas d'écart (il redirait celui du P&L) ; l'étiquette « sans rebond », et la période d'avant dans la bulle.
  const e4=((cel[3]&&cel[3].querySelector('.st2-k-e'))||{}).textContent||'', t4=cel[3]&&cel[3].getAttribute('data-st')!=null?window.__txt(ST2_TIPS[+cel[3].getAttribute('data-st')]):'';
  const sansAv=!dd.txt.trim()&&/sans rebond/.test(e4)&&!!D.EJ0&&D.EJ0.n>0&&Math.abs(D.EJ0.dd+D.EJ0.net)<1&&(!/aussi, la baisse a couru/.test(t4)||t4.includes(st2M(-D.EJ0.dd)));
  return {ok:okL,jours:(dd.av!=null&&Math.abs(dd.av-ddAv)<=1)||sansAv,txt:L.map(o=>o.txt.replace(/\s+/g,' ').trim()).join(' | ')+(sansAv?' (la baisse : sans rebond, comme avant)':'')}});
ok(K9.ok&&K9.jours,'contrôle 9 : l’écart affiché = la valeur − son « avant » ; la plus grosse baisse se compare aux jours d’avant ('+K9.txt+')');
// Le motif qui passe : la revanche, son chiffre en excès, « Ajouter à ma Discipline » ; le chiffre de « À faire » = celui du
// classement (contrôle 7) ; aucune phrase interdite.
const RV=await p.evaluate(()=>{const D=window._st2D, c=D.cts.tous.find(x=>x.id==='revanche'), R=c&&c.R, f=D.cts.fuites[0];
  const fa=document.querySelector('#st2-faire .st2-ct.faire'), fig=fa&&fa.querySelector('.st2-ct-m b');
  const li=f&&[...document.querySelectorAll('#st2-b-liste ol.st2-err:not(.surv):not(.forces)>li')].find(l=>l.querySelector('.st2-err-t').textContent===f.titre);
  return {passe:!!c&&st2Passe(c),exces:!!c&&c.fig.v===st2M((R.ma-R.mb)*R.na),n:R&&R.na,fig:c&&c.fig.v,or:fa?fa.querySelectorAll('.st2-or').length:0,
    c7:!!fig&&!!li&&fig.textContent===li.querySelector('.st2-err-v b').textContent,f:f&&f.id}});
ok(RV.passe&&RV.exces,'le motif de revanche passe : son chiffre est l’excès sur les trades à froid ('+RV.fig+', '+RV.n+' trades)');
ok(RV.or===1&&RV.c7,'« À faire » : une seule action dorée, pour un constat qui passe ('+RV.f+') ; contrôle 7 : son chiffre = celui du classement');
const INT=await p.evaluate(()=>{const D=window._st2D, txt=document.getElementById('st2').innerText+' '+ST2_TIPS.join(' ').replace(/<[^>]+>/g,' '), L=D.lec||{};
  const ann=((L.annonce&&L.annonce.ann)||[]).length, k1=L.rang&&L.rang.k1, mnq=D.T.length?D.T.filter(t=>t.rac==='MNQ').length/D.T.length:0;
  const bad=[/c’est la revanche qui coûte/i,/ta meilleure taille/i,/Garde ta recette/].filter(r=>r.test(txt)).map(String);
  if(ann<8&&/te réussissent/.test(txt))bad.push('te réussissent ('+ann+' jours d’annonce)');
  if(k1&&k1.R.mb<0&&/Arrête-toi à/.test(txt))bad.push('Arrête-toi à (le 1er trade perd)');
  if(mnq>0.8&&/MNQ te coûte/.test(txt))bad.push('Le MNQ te coûte (MNQ à '+Math.round(mnq*100)+' %)');
  return {bad,ann,mnq:Math.round(mnq*100)}});
ok(!INT.bad.length,'phrases interdites absentes (« c’est la revanche qui coûte », « ta meilleure taille », « te réussissent » sous 8 jours d’annonce — '+INT.ann+' ici —, « Arrête-toi à » quand le 1er trade perd, « Le MNQ te coûte » à '+INT.mnq+' % de MNQ, « Garde ta recette »)'+(INT.bad.length?' : '+INT.bad.join(' | '):''));

// 1. Les retraits, rien de natif
ok(await p.evaluate(()=>!document.querySelector('#stats-mv,#stats-cst,#stats-mur,#stats-host,.mur-c,.cst,#mv-c,#st2-profil')&&!/Monte Carlo|chances de passer|Ton profil|radar/i.test(document.getElementById('st2').innerText)),'multivers, constellation, mur, profil, Monte Carlo : absents');
ok(await p.evaluate(()=>!document.querySelector('#view-stats canvas,#view-stats textarea,#view-stats input,#view-stats select,#view-stats [title]')),'aucun canvas, champ natif, select ni title dans la vue');
ok(await p.evaluate(()=>['mvHTML','cstHTML','murHTML','autopsieOuvrir','statsMoisSet','E2Txt'].every(f=>typeof window[f]==='undefined')),'fonctions retirées (mvHTML, cstHTML, murHTML, autopsieOuvrir, statsMoisSet)');

// 2. L'organisation : l'en-tête, la barre (période et sommaire), l'essentiel, le mot du coach, la carte des séances, puis les
// cinq rubriques l'une sous l'autre (une seule page qui défile : plus d'onglets ni de flèches) ; une seule forme, à
// l'ordinateur comme au téléphone (refonte, étape 2).
const org=await p.evaluate(()=>{const h=document.getElementById('st2');
  return {casse:h.getAttribute('data-casse'),enf:[...h.children].map(e=>e.id||e.className.split(' ')[0]),h1:document.querySelectorAll('#view-stats h1').length,
    rubs:[...h.querySelectorAll(':scope>section.st2-rubq')].map(s=>s.id),onglets:h.querySelectorAll('[role=tab]:not(.a2-rail [role=tab]),[role=tabpanel],#st2-rub,.st2-rub-pied').length,
    // (le nom d'une section : son h2 — l'essentiel y ajoute sa question, « Où j’en suis ? », lue avant lui)
    h2:[...document.querySelectorAll('#st2 section')].every(s=>{const ids=(s.getAttribute('aria-labelledby')||'').split(' '), t=document.getElementById(ids[ids.length-1]);return t&&t.tagName==='H2'})}});
const ORDRE='st2-tete,st2-dock,st2-verdict,st2-faire,st2-carte,'+RUBS.map(r=>'st2-'+r).join();
ok(org.casse==='non'&&org.enf.join()===ORDRE,'dans l’ordre : l’en-tête, la barre, l’essentiel, le mot du coach, la carte des séances, Tes comptes, Ton argent réel, Ton edge, Tes horaires, Tes erreurs ('+org.enf.join(', ')+')');
ok(org.rubs.join()===RUBS.map(r=>'st2-'+r).join()&&org.onglets===0,'les cinq rubriques dans la page, l’une sous l’autre : ni onglet, ni panneau, ni flèche');
// Le registre : les ids retirés n'existent plus (Résultat, Ta courbe, Ton plus gros recul, Les jours de la semaine, Ton trading
// et ta poche, le second Par prop firm) ; la pastille « À jour » et sa couverture non plus.
const reg=await p.evaluate(R=>({ret:R.filter(id=>document.getElementById(id)),aj:!!document.querySelector('#st2 .st2-ajour,#st2 .st2-cov0'),
  tete:(()=>{const e=document.querySelector('#st2>header.st2-tete');return !!e&&!!e.querySelector('h1.st2-t')&&!!e.querySelector('.stm-vue')&&(innerWidth<=640||e.classList.contains('st2-tete-d'))})(),
  // (refonte, étape 7) au téléphone, une seule rangée : la partie lue ▾ et la période ▾, aucun rail
  dock:(()=>{const d=document.querySelector('#st2>.st2-dock');return !!d&&d.classList.contains('st2-dk2')&&(innerWidth<=640
    ?!!d.querySelector('.st2-dk-r>button.st2-dk-somm[aria-haspopup=listbox]')&&!!d.querySelector('.st2-dk-r>button.st2-dk-per[aria-haspopup=listbox]')&&!d.querySelector('.st2-nav,.a2-rail,[data-st2-rail],[data-per]')
    :!!d.querySelector('.st2-dk-a [data-per]')&&!d.querySelector('.st2-dk-a .st2-nav'))})(),
  // (refonte, étape 6) le bouton des comptes : en tête de la rangée A à l'ordinateur, dans l'en-tête au téléphone
  cf:innerWidth<=640?!!document.querySelector('#st2>header.st2-tete>#st2-cf.st2-cf[aria-haspopup=listbox]')&&!document.querySelector('#st2>.st2-dock #st2-cf')
    :!!document.querySelector('#st2>.st2-dock .st2-dk-a>#st2-cf.st2-cf[aria-haspopup=listbox]:first-child')}),RETIRES);
ok(!reg.ret.length&&!reg.aj,'le registre : '+RETIRES.join(', ')+' et « À jour » ne sont plus dans la page'+(reg.ret.length?' — encore là : '+reg.ret.join(', '):''));
ok(reg.tete&&reg.dock,'l’en-tête (le titre, « Mes trades · Le marché ») ne colle pas ; la barre collée'+(W>640?' a deux rangées : la période, puis le sommaire':' : une seule rangée, la partie lue ▾ et la période ▾, sans rail'));
ok(reg.cf,'le bouton des comptes (« Tous tes comptes ») : '+(W>640?'en tête de la rangée A de la barre collée, devant la période':'dans l’en-tête, hors de la barre collée'));
ok(org.h1===1&&org.h2,'un seul h1, chaque section a son h2');
// Les plaques au style Apple : ni liseré du haut, ni lueur, ni sol, ni mot géant (un seul mot géant : celui du pupitre).
ok(await p.evaluate(()=>{const P=[...document.querySelectorAll('#st2 .st2-pl,#st2 .st2-bloc,#st2 .st2-ct')];
  return P.length>0&&!document.querySelector('#st2 .st2-pl-dec,#st2 .st2-pl .mot,#st2 .st2-s-fond,#st2 .st2-s-live')&&document.querySelectorAll('#st2 .st2-s-mot').length===1
    &&P.every(s=>['::before','::after'].every(ps=>{const b=getComputedStyle(s,ps);return b.content==='none'||b.display==='none'}))}),'plaques, blocs et cartes au style Apple : ni liseré, ni lueur, ni mot géant (un seul, celui du pupitre)');

// 3. Le sommaire (dans la barre collée) : un bouton par partie de la page, la réponse d'une rubrique dans son libellé
// accessible (sans point de couleur : le vert ne dit qu'un gain), le pouce gris sous la partie qu'on lit.
const SOMM=['verdict','carte'].concat(RUBS);
if(!MOB){
const tabs=await p.evaluate(()=>{const D=window._st2D, l=[...document.querySelectorAll('#st2 .st2-nav [data-nav]')];
  return {n:l.length,ids:l.map(b=>b.getAttribute('data-nav')).join(),txt:l.map(b=>(b.querySelector('.st2-nav-l')||b).textContent.trim()).join('|'),
    on:l.filter(b=>b.classList.contains('on')).map(b=>b.getAttribute('data-nav')).join(),cur:l.filter(b=>b.getAttribute('aria-current')==='true').length,
    ctrl:l.every(b=>!!document.getElementById(b.getAttribute('aria-controls'))),bouton:l.every(b=>b.tagName==='BUTTON'&&!b.hasAttribute('role')&&b.tabIndex===0),
    lab:l.map(b=>b.getAttribute('aria-label')),
    labOk:l.every(b=>{const id=b.getAttribute('data-nav'),S=st2SommDe(id),V=st2RubVerdict(D,id);return !!S&&!!V.court&&b.getAttribute('aria-label')===S.tab+' : '+V.court}),
    sansPt:!document.querySelector('#st2 .st2-nav .st2-nav-pt')&&l.every(b=>[b,...b.querySelectorAll('*')].every(e=>{const c=getComputedStyle(e);
      return ![c.backgroundColor,c.color].some(x=>/rgb\((48, 209, 88|255, 69, 58|255, 159, 67)\)/.test(x))}))}});
ok(tabs.n===7&&tabs.ids===SOMM.join(),'le sommaire, sept parties : '+tabs.txt);
ok(tabs.on==='verdict'&&tabs.cur===1&&tabs.ctrl&&tabs.bouton,'des boutons simples (ni tablist ni onglet), chacun relié à sa partie ; « L’essentiel » en haut de page');
ok(tabs.labOk&&tabs.sansPt,'chaque partie dit sa réponse courte dans son libellé accessible, sans point de couleur ('+tabs.lab.join(' · ')+')');
const pil=await p.evaluate(()=>{const on=document.querySelector('#st2 .st2-nav button.on'),pl=document.querySelector('#st2 .st2-nav-pil');const m=(pl.style.transform||'').match(/translateX\(([-\d.]+)px\)/);
  return !!on&&!!m&&Math.abs(+m[1]-on.offsetLeft)<1.5&&Math.abs(parseFloat(pl.style.width)-on.offsetWidth)<1.5});
ok(pil,'le pouce se pose sous la partie lue');
}else{
  // (refonte, étape 7 — cahier §7.2) Au téléphone, le sommaire est une feuille : la rangée collée dit la partie lue (« L’essentiel »)
  // et l'ouvre ; une ligne par partie, son symbole, son nom, sa réponse courte (son libellé accessible), une coche sur la partie lue.
  await p.evaluate(()=>window.scrollTo(0,0));await feuille('somm');
  const fs=await p.evaluate(()=>{const D=window._st2D, b=document.querySelector('#st2 .st2-dk-somm'), f=document.getElementById('st2-fe'), l=f?[...f.querySelectorAll('[role=option]')]:[];
    const sr=(f||document.body).getBoundingClientRect();
    return {lab:(b.querySelector('.st2-dk-l')||{}).textContent,exp:b.getAttribute('aria-expanded'),role:f&&f.getAttribute('role'),jd:!!f&&f.classList.contains('jd-cf-pop'),
      n:l.length,ids:l.map(o=>o.getAttribute('data-nav')).join(),txt:l.map(o=>o.querySelector('b').textContent).join('|'),
      court:l.every(o=>{const id=o.getAttribute('data-nav'),V=st2RubVerdict(D,id),S=st2SommDe(id);return !!V.court&&(o.querySelector('em')||{}).textContent===V.court&&o.getAttribute('aria-label')===S.tab+' : '+V.court}),
      ico:l.every(o=>!!o.querySelector('.st2-cf-i svg')),coche:l.filter(o=>o.getAttribute('aria-selected')==='true'&&o.querySelector('.st2-cf-ok svg')).map(o=>o.getAttribute('data-nav')).join(),
      focus:document.activeElement&&document.activeElement.getAttribute('data-nav'),bas:Math.round(innerHeight-sr.bottom),gauche:Math.round(sr.left),droite:Math.round(innerWidth-sr.right),
      cibles:l.every(o=>o.getBoundingClientRect().height>=40)}});
  ok(fs.lab===(W<390?'Essentiel':'L’essentiel')&&fs.exp==='true'&&fs.role==='listbox'&&fs.jd,'au téléphone, la rangée collée dit la partie lue (« '+fs.lab+' ») et ouvre la feuille du sommaire (une liste maison)');
  ok(fs.n===7&&fs.ids===SOMM.join(),'la feuille du sommaire, sept parties : '+fs.txt);
  ok(fs.court&&fs.ico,'chaque partie, son symbole et sa réponse courte (aussi dans son libellé accessible)');
  ok(fs.coche==='verdict'&&fs.focus==='verdict','une coche sur la partie lue, le focus sur elle');
  ok(fs.bas>=0&&fs.bas<=24&&fs.gauche>=0&&fs.droite>=0&&fs.cibles,'la feuille au bas de l’écran, des lignes de 40 px au moins');
  await cap('feuille_somm');
  await p.keyboard.press('Escape');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>!document.getElementById('st2-fe')&&document.activeElement&&document.activeElement.classList.contains('st2-dk-somm')&&document.activeElement.getAttribute('aria-expanded')==='false'),'Échap ferme la feuille et rend le focus au bouton');
}

// 4. L'essentiel : quatre chiffres clés lisibles en cinq secondes, chacun avec sa phrase et son écart.
await cap('essentiel','#st2-verdict');
const ks=await p.evaluate(()=>{const D=window._st2D, v=document.getElementById('st2-verdict'), E=D.ET, E0=D.ET0;
  const cel=[...v.querySelectorAll('dl.st2-ks4>.st2-k')];
  const b=c=>{const x=c.querySelector('dd b');return x?x.textContent.trim():''};
  // (refonte, étape 4 : leurs noms en mots simples, une étiquette sous chaque valeur — « 51 % pour ne pas perdre » —, « avant : … »)
  return {lab:cel.map(c=>c.querySelector('dt').textContent.trim()),val:cel.map(b),lec:cel.map(c=>(c.querySelector('.st2-k-l')||{}).textContent||''),
    dl:cel.map(c=>(c.querySelector('.st2-dl')||{}).textContent||''),eq:(cel[2]&&cel[2].querySelector('.st2-k-s')||{}).textContent||'',
    etq:cel.map(c=>{const e=c.querySelector(':scope>.st2-k-s.st2-k-e');return e?{t:e.textContent.replace(/\s+/g,' ').trim(),avantEcart:!!e.nextElementSibling&&e.nextElementSibling.matches('.st2-dl')}:null}),
    att:[st2M(E.esper,true),st2Pf(E.pf),st2Pct(E.taux),st2M(-D.EJ.dd)],seuil:st2Pct(E.seuil)+' pour ne pas perdre',avant:'avant : '+st2M(E0.esper,true),e2:st2M(Number(st2Pf(E.pf).replace(/[\s\u202f\u00a0]/g,'').replace(',','.')))+' gagnés pour $1 perdu',
    n:E.n,esper:E.esper,pf:E.pf,lecAtt:(E.esper<0?'Un trade te coûte '+st2M(-E.esper):'Un trade te rapporte '+st2M(E.esper))+' en moyenne, sur '+E.n+' trades.'}});
ok(ks.lab.join('|')==='Un trade en moyenne|Profit factor|Trades gagnants|Plus grosse baisse','quatre chiffres clés : '+ks.lab.join(' · '));
ok(ks.etq.every((e,k)=>e&&e.t&&e.t.length<=32&&!/\.$/.test(e.t)&&(e.avantEcart||k===3&&/sans rebond/.test(e.t)&&!ks.dl[3]))&&ks.etq[0].t===(ks.esper<0?'ce que te coûte un trade':'ce que te rapporte un trade')&&ks.etq[1].t===ks.e2&&/^(il reste \$[\d,.]+ à reprendre|reprise en \d+ jours?|aucune baisse|depuis le 1er jour, sans rebond)$/.test(ks.etq[3].t),
  'chacun porte, sous sa valeur et avant son écart, une étiquette en mots simples (32 caractères au plus) : '+ks.etq.map(e=>e&&e.t).join(' · '));
ok(JSON.stringify(ks.val)===JSON.stringify(ks.att)&&ks.eq.replace(/\s/g,' ')===ks.seuil.replace(/\s/g,' '),'leurs valeurs suivent le moteur : '+ks.val.join(' · ')+' ('+ks.eq+')');
ok(ks.lec.every(t=>t.trim().length>12)&&ks.lec[0].replace(/\s/g,' ')===ks.lecAtt.replace(/\s/g,' '),'chacun a sa phrase : « '+ks.lec[0]+' »');
// (refonte, étape 5 : ce qu'il reste à reprendre est l'étiquette en vue de la plus grosse baisse ; sa bulle dit d'où à où)
ok(/Pour \$1 perdu, tu (ne gagnes que|gagnes) \$\d/.test(ks.lec[1])&&/(point|pour ne pas perdre|ce qu’il te faut)/.test(ks.lec[2])&&/sous ton plus haut|Aucune baisse/.test(ks.lec[3])&&!/reprendre/.test(ks.lec[3]),'profit factor en dollars, réussite face à l’équilibre, la plus grosse baisse : d’où à où, les jours sous ton plus haut (ce qu’il reste à reprendre : son étiquette)');
// (finition, 1er novembre 2026 : « avant : » insécable ; la plus grosse baisse partie du 1er jour sans rebond ne redit pas l'écart du P&L)
ok(ks.dl.every((t,k)=>k===3&&!t&&ks.etq[3]&&/sans rebond/.test(ks.etq[3].t)||/^(▲|▼|= stable)/.test(t.trim())&&/ · avant : /.test(t.replace(/\s/g,' ')))&&ks.dl[0].replace(/\s/g,' ').includes(ks.avant.replace(/\s/g,' ')),'chaque chiffre se compare à la période jumelle, « avant : … » ('+ks.dl[0].trim()+')');
// (refonte, étape 4 — cahier §8) La flèche dit le sens ; un écart en dollars prend la couleur de son signe (vert ▲ +, rouge ▼ −),
// un écart sans dollar est gris (st2-ng) : « Profit factor ▲ +0,16 », « Trades gagnants ▲ +14 pts ».
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2-verdict .st2-k i')].filter(i=>/^[▲▼]/.test(i.textContent)).every(i=>/\$/.test(i.textContent)?(/st2-up/.test(i.className)&&/^▲ \+\$/.test(i.textContent)||/st2-dn/.test(i.className)&&/^▼ −\$/.test(i.textContent)||/st2-ng/.test(i.className)&&/pas encore net/.test((i.nextElementSibling||{}).textContent||'')):/st2-ng/.test(i.className))
  &&[...document.querySelectorAll('#st2-verdict .st2-kc-pf .st2-dl i,#st2-verdict .st2-kc-reu .st2-dl i')].every(i=>!/st2-(up|dn)/.test(i.className))),'les écarts du pupitre : en dollars, la couleur de leur signe ; le profit factor et les trades gagnants, en gris');
// Le pupitre : le net, son écart, sa phrase, la courbe et le code-barres.
const pu=await p.evaluate(()=>{const v=document.getElementById('st2-verdict'),D=window._st2D,E=D.EJ,E0=D.EJ0,Sr=D._sr;
  const net=v.querySelector('.st2-net'),chip=v.querySelector('.st2-s-cmp'),c=getComputedStyle(net).color;
  const cb=[...v.querySelectorAll('.st2-cb i')],tr=cb.filter(i=>/\b(g|p|z)\b/.test(i.className));
  const an=v.querySelector('.st2-k-an.ap-an'), arcs=an?[...an.querySelectorAll('circle.ap-an-v')]:[], Et=D.T.length?D.ET:D.EJ;
  return {salle:v.classList.contains('st2-salle'),decor:!!v.querySelector('.st2-s-fond,.st2-s-live,.sol,.halo,.rayon'),
    anneau:!!an&&!an.querySelector('line')&&arcs.length===[Et.g,Et.p,Et.n-Et.g-Et.p].filter(x=>x>0).length&&arcs.every(a=>/ap-t-(pos|neg|ora)/.test(a.getAttribute('class'))),
    parts:arcs.map(a=>(a.getAttribute('class').match(/ap-t-(\w+)/)||[])[1]).join('+'),
    mot:(v.querySelector('.st2-s-mot')||{}).textContent,net:+net.dataset.v,E:E.net,coul:c,
    chip:chip?chip.textContent:'',chipCl:chip?chip.className:'',d:E.net-E0.net,attendu:ST2_F.usd(st2R(E.net)-st2R(E0.net)),
    verdict:(v.querySelector('h2.st2-ve-v')||{}).textContent,
    cols:Sr.cols.length,cb:cb.length,tr:tr.length,jours:Sr.cols.filter(o=>o.n>0).length,J:D.J.length,
    ligne:!!v.querySelector('.st2-sc svg path.ligne'),gh:!!v.querySelector('.st2-sc svg path.gh'),J0:(D.J0||[]).length}});
ok(pu.salle&&!pu.decor&&pu.mot==='30 jours','pupitre au style Apple : le verre du site et le mot de la période « '+pu.mot+' », ni sol, ni halo, ni faisceau, ni point « en direct »');
ok(pu.anneau,'trades gagnants : l’anneau d’Activité, en parts pleines ('+pu.parts+'), sans cran');
ok(Math.abs(pu.net-pu.E)<0.005&&(pu.E>0?/48, 209, 88/.test(pu.coul):pu.E<0?/255, 69, 58/.test(pu.coul):/255, 182, 107/.test(pu.coul)),'net du pupitre = D.EJ.net ('+pu.net+'), en '+(pu.E>0?'vert':pu.E<0?'rouge':'orange'));
ok(pu.chip.includes(pu.attendu)&&(Math.abs(pu.d)<50||(pu.d>0?/mieux/:/moins/).test(pu.chipCl))&&/(▲|▼)/.test(pu.chip),'écart à la jumelle : '+pu.chip.trim());
ok(/^(Tu (progresses|recules|tiens ton niveau|gagnes|perds)|À l’équilibre|Mieux par (trade|jour), moins bien au total|Mieux au total, moins bien par (trade|jour))\.$/.test(pu.verdict),'le titre du verdict : « '+pu.verdict+' »');
ok(pu.cb===pu.cols&&pu.tr===pu.jours&&pu.jours===pu.J&&pu.ligne&&(pu.J0?pu.gh:!pu.gh),'code-barres ('+pu.cb+' colonnes, '+pu.tr+' journées), courbe du cumul et fantôme de la période d’avant');
// Le pupitre complété (refonte, étape 2) : « Dans ta poche » (l'argent réel de la période, un clic mène à Ton argent réel), le
// mot géant en bas de la colonne de gauche (plus derrière la courbe), la plus grosse baisse marquée sur la courbe, l'« avant »
// de l'écart en vue, la couverture et sa bulle (« Recalculé à chaque saisie » : la pastille « À jour » n'est plus).
const pc=await p.evaluate(()=>{const v=document.getElementById('st2-verdict'), D=window._st2D, A=st2Arg(D), b=v.querySelector('button.st2-poche');
  const g=v.querySelector('.st2-s-g'), d=v.querySelector('.st2-s-d'), m=v.querySelector('.st2-s-mot'), cov=v.querySelector('.st2-cov');
  const mr=m.getBoundingClientRect(), dr=d.getBoundingClientRect(), vu=getComputedStyle(m).display!=='none';
  const P=st2Recul(D).pire;
  return {poche:!!b&&!!A&&b.querySelector('b').textContent===st2M(A.net,true)&&b.getAttribute('data-aller')==='st2-argent'&&!!b.closest('.st2-s-g'),
    bas:m.classList.contains('bas')&&m.parentElement.classList.contains('st2-s-c')&&(!vu||mr.right<=dr.left+4),vu,
    // (finition, 1er novembre 2026) une plage grise du sommet au creux, le niveau du sommet en tirets
    rec:!P||(!!v.querySelector('.st2-sc .st2-sc-recz')&&!!v.querySelector('.st2-sc .st2-sc-rech')&&!v.querySelector('.st2-sc .st2-co-rec')&&/Plus grosse baisse/.test(v.querySelector('.st2-sc-leg').textContent)),
    leg:/^Les 30 derniers jours, cumulés/.test(v.querySelector('.st2-sc-leg').textContent.trim()),
    lab:/^P&L de trading · 30 derniers jours/i.test(v.querySelector('.st2-s-lab>span').textContent),
    avant:v.querySelector('.st2-s-cmp').textContent.includes('('+st2M(D.EJ0.net,true)+')'),
    cov:!!cov&&cov.tabIndex===0&&/Recalculé à chaque saisie · heures de Paris/.test(window.__txt(ST2_TIPS[+cov.getAttribute('data-st')]||''))}});
ok(pc.poche,'« Dans ta poche » au pupitre : le net de ton argent réel, un clic mène à « Ton argent réel »');
ok(pc.bas&&(W>900?pc.vu:!pc.vu||W>640),'le mot géant en bas de la colonne de gauche, plus sous la courbe'+(W<=640?' (caché au téléphone)':''));
ok(pc.rec&&pc.leg,'la plus grosse baisse marquée sur la courbe (une plage grise du sommet au creux, plus de barre rouge d’un jour), la légende « Les 30 derniers jours, cumulés »');
ok(pc.lab&&pc.avant,'l’étiquette « P&L de trading · 30 derniers jours », l’écart et la valeur d’avant en vue');
ok(pc.cov,'la couverture a sa bulle : « Recalculé à chaque saisie · heures de Paris »');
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
  const fa=s.querySelector('.st2-ct.faire'), ga=s.querySelector('.st2-ct.force'), pi=fa&&fa.querySelector('.st2-ct-t .st2-fi');
  return {n:s.querySelectorAll('.st2-faire-g>.st2-ct').length,action:f&&f.action,regle:f&&f.regle,txt:fa?fa.textContent:'',f:!!f,
    src:!!fa.querySelector('.st2-ct-src'),or:fa.querySelectorAll('.st2-or').length,lien:!!f&&!!fa.querySelector('[data-rub="'+f.rub+'"][data-aller="'+f.bloc+'"]'),
    pill:pi?pi.textContent:'',pillAtt:f?(f.niveau==='solide'?'Solide':'À confirmer')+' · '+a2Plur(f.n,f.u):'',
    garde:ga?ga.textContent:'',force:fo&&fo.titre,seul:s.querySelector('.st2-faire-g').classList.contains('st2-faire-1'),cts:D.cts.tous.map(c=>c.id+':'+c.type+':'+c.niveau).join(' ')}});
console.log('constats :',co.cts);
ok(co.n===(co.force?2:1)&&(co.force?!co.seul:co.seul),'« À faire à ta prochaine séance »'+(co.force?' et « À garder »':' seule, sur toute la largeur (aucune force ne passe)'));
ok(co.f&&!!co.action&&co.txt.includes(co.action)&&(!co.regle||co.txt.includes(co.regle))&&co.src&&co.pill===co.pillAtt,'« À faire » : le geste qui vise l’erreur la plus chère (« '+co.action+' »), sa règle, d’où il vient, sa pastille « '+co.pill+' »');
ok(co.or===(co.regle?1:0)&&co.lien,'une seule action dorée (Ajouter à ma Discipline) et « Voir la preuve » vers le bloc du constat');
ok(!co.force||co.garde.includes(co.force),'« À garder » : la force n°1'+(co.force?' (« '+co.force+' »)':''));
// Le gros chiffre d'un constat dit la même chose que son titre ; seuls les constats qui passent sont classés (solide ou à
// confirmer), « à surveiller » à part ; un seul vocabulaire.
const coh=await p.evaluate(()=>{const bad=[], K=window._st2D.cts;const m=x=>{const r=String(x).match(/\$[\d,.]+/);return r?r[0]:null};
  K.tous.forEach(c=>{const t=m(c.titre);if(!c.fig){if(c.impact)bad.push(c.id+' sans chiffre');return}const f=m(c.fig.v);if(t&&f&&t!==f)bad.push(c.id+' : '+t+' ≠ '+f)});
  const niv=K.fuites.concat(K.forces,K.pistes).filter(c=>!(c.niveau==='solide'||c.niveau==='confirmer')||c.fiable!==(c.niveau==='solide')).map(c=>c.id+' '+c.niveau)
    .concat((K.surv||[]).filter(c=>c.niveau!=='surveiller'||c.regle&&document.querySelector('#st2-b-liste ol.surv button.st2-ct-mini')).map(c=>c.id+' à surveiller '+c.niveau));
  return {bad,niv,disc:/jours disciplinés/i.test(document.getElementById('st2').innerText+' '+ST2_TIPS.join(' '))}});
ok(!coh.bad.length,'chaque constat : titre et gros chiffre disent la même chose'+(coh.bad.length?' : '+coh.bad.join(' | '):''));
ok(!coh.niv.length,'seuls les constats qui tiennent sont classés (« Solide » au niveau solide, « À confirmer » en dessous) ; « à surveiller » à part, sans règle'+(coh.niv.length?' : '+coh.niv.join(' | '):''));
ok(!coh.disc,'« journées parfaites », jamais « jours disciplinés »');
await cap('coach','#st2-faire');

// 6. Le sommaire au clavier et au défilement : Tab passe d'un bouton à l'autre, Entrée amène la partie sous la barre ;
// le pouce suit la lecture.
// (posée : trois lectures égales de suite, une demi-seconde sans bouger — une machine chargée fige le défilement doux un instant)
const posee=async()=>{await p.waitForTimeout(500);for(let i=0,y0=-1,n=0;i<32;i++){const y=await p.evaluate(()=>scrollY);if(y===y0){if(++n>=2)break}else n=0;y0=y;await p.waitForTimeout(250)}};
// (au téléphone, la partie lue est celle que dit le bouton du sommaire de la rangée collée : refonte, étape 7)
const navOn=()=>p.evaluate(m=>{if(!m)return [...document.querySelectorAll('#st2 .st2-nav [data-nav].on')].map(b=>b.getAttribute('data-nav')).join();
  const l=(document.querySelector('#st2 .st2-dk-somm .st2-dk-l')||{}).textContent, S=ST2_SOMM.filter(x=>x.tab===l||x.court===l)[0];return S?S.id:'?'+l},MOB);
if(!MOB){
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('#st2 .st2-nav [data-nav="carte"]').focus({preventScroll:true})});
await p.keyboard.press('Tab');await p.waitForTimeout(60);
await p.keyboard.press('Tab');await p.waitForTimeout(60);
await p.keyboard.press('Tab');await p.waitForTimeout(60);
const k1=await p.evaluate(()=>(document.activeElement||{}).getAttribute&&document.activeElement.getAttribute('data-nav'));
ok(k1==='edge','Tab passe d’un bouton du sommaire au suivant (« Edge »)');
await p.keyboard.press('Enter');await posee();
const k2=await p.evaluate(()=>{const s=document.getElementById('st2-edge');return {top:st2DocY(s)-scrollY,bas:st2DockBas(),f:document.activeElement&&document.activeElement.getAttribute('data-nav')}});
ok(k2.top>=k2.bas&&k2.top<=k2.bas+40&&(await navOn())==='edge'&&k2.f==='edge','Entrée amène « Ma façon de trader gagne-t-elle ? » sous la barre, le pouce s’y pose, le focus reste au sommaire');
}else{
// Au téléphone : Entrée sur le bouton du sommaire ouvre sa feuille, ↓ va d'une partie à la suivante, Entrée y mène — sous la rangée
// collée revenue, le bouton dit la partie, le focus revient au bouton.
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('#st2 .st2-dk-somm').focus({preventScroll:true})});
await p.keyboard.press('Enter');await p.waitForTimeout(250);
for(let i=0;i<4;i++){await p.keyboard.press('ArrowDown');await p.waitForTimeout(40)}
const k1=await p.evaluate(()=>(document.activeElement||{}).getAttribute&&document.activeElement.closest('#st2-fe')&&document.activeElement.getAttribute('data-nav'));
ok(k1==='edge','au téléphone, Entrée ouvre la feuille du sommaire et ↓ passe d’une partie à la suivante (« Edge »)');
await p.keyboard.press('Enter');await posee();
const k2=await p.evaluate(()=>{const s=document.getElementById('st2-edge'), d=document.querySelector('#st2 .st2-dk2');return {top:st2DocY(s)-scrollY,bas:st2DockBas(),cache:d.classList.contains('st2-cache'),fe:!!document.getElementById('st2-fe'),f:!!document.activeElement&&document.activeElement.classList.contains('st2-dk-somm')}});
ok(!k2.fe&&!k2.cache&&k2.top>=k2.bas&&k2.top<=k2.bas+40&&(await navOn())==='edge'&&k2.f,'Entrée amène « Ma façon de trader gagne-t-elle ? » sous la rangée collée, son bouton dit « Edge », le focus y revient ('+Math.round(k2.top)+' / '+Math.round(k2.bas)+')');
}
await p.evaluate(()=>{const s=document.getElementById('st2-erreurs');window.scrollTo(0,st2DocY(s)-st2DockBas()+20)});await p.waitForTimeout(500);
ok((await navOn())==='erreurs','en défilant, le pouce suit la partie lue (« Erreurs »)');
await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(500);
ok((await navOn())==='erreurs','en bas de la page : « Erreurs »');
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

// La carte des séances (refonte, étape 2 : elle reçoit les chiffres de « Résultat », Ta semaine et Ta régularité) : son nom en
// titre, sa question au-dessus, sa réponse (les semaines), ses blocs.
const nb=x=>String(x).replace(/\s/g,' ');
await p.evaluate(()=>window.__ouvrir('carte'));await p.waitForTimeout(250);
const rc=await p.evaluate(()=>{const s=document.getElementById('st2-carte'), V=st2RubVerdict(window._st2D,'carte');
  return {h2:(s.querySelector('h2')||{}).textContent,sur:(s.querySelector('.st2-pl-sur')||{}).textContent||'',rep:(s.querySelector('p.st2-rep')||{}).textContent||'',repAtt:window.__txt(V.rep),
    ids:[...s.querySelectorAll('.st2-bloc')].map(b=>b.id)}});
ok(rc.h2==='Ta carte des séances'&&rc.sur==='Comment se passent mes jours ?'&&nb(rc.rep)===nb(rc.repAtt)&&/semaine/.test(rc.rep)&&!/vertes|journée/.test(rc.rep),'la carte des séances : son nom, sa question « '+rc.sur+' », sa réponse sur les semaines « '+rc.rep+' »');
ok(BLOCS_CARTE.every(b=>rc.ids.includes(b)),'ses blocs : '+rc.ids.join(', '));
await cap('carte','#st2-carte');

// 7 ter. Les trois niveaux (refonte, étape 3) : les rangs repliés — la question en bouton, la réponse en vue, le corps replié —,
// deux par rangée dès 1 100 px ; un clic les ouvre (gardé), le clavier aussi ; les lectures sans rien à mesurer ne se dessinent
// pas et la ligne grise de leur partie les nomme.
await p.evaluate(()=>{window.__fermer();window.scrollTo(0,0)});await p.waitForTimeout(150);
const RG=await p.evaluate(()=>{
  const vu=e=>{if(!e||e.closest('.st2-sr,[hidden]'))return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1};
  const vis=el=>{const L=[];const w=n=>{for(const k of n.childNodes){if(k.nodeType===3){const t=k.textContent.trim();if(t)L.push(t)}else if(k.nodeType===1){if(k.classList.contains('st2-sr')||k.hidden)continue;w(k)}}};w(el);return L.join(' ').replace(/\s+/g,' ')};
  const pb=[], par={};let lmax=0;
  document.querySelectorAll('#st2 .st2-repli').forEach(a=>{
    const sec=a.closest('section[id^="st2-"]'), rub=sec?sec.id.replace(/^st2-/,''):'?';(par[rub]=par[rub]||[]).push(a.id);
    const b=a.querySelector(':scope>.st2-bl-h>h3>button.st2-rg-b'), c=b&&document.getElementById(b.getAttribute('aria-controls')), P=a.querySelector(':scope>p.st2-lec');
    if(!b){pb.push(a.id+' : pas de h3 > button');return}
    if(b.getAttribute('aria-expanded')!=='false')pb.push(a.id+' : ouvert par défaut');
    if(!c||!c.hidden||c.parentElement!==a)pb.push(a.id+' : corps pas caché');
    if(b.querySelector('p,button,a,input,[tabindex]'))pb.push(a.id+' : un p ou un élément focusable dans le bouton');
    const t=P?vis(P):'';lmax=Math.max(lmax,t.length);if(!P||!vu(P)||t.length<10||t.length>140)pb.push(a.id+' : réponse '+(P?t.length+' c.':'absente'));
    // au téléphone (390), la réponse tient en deux lignes au plus
    if(P&&innerWidth>360&&innerWidth<=640){const l=Math.round(P.getBoundingClientRect().height/(parseFloat(getComputedStyle(P).lineHeight)||20));if(l>2)pb.push(a.id+' : réponse sur '+l+' lignes')}
    const pq=a.querySelector(':scope>.st2-bl-h .st2-tt-t');if(pq&&(pq.closest('h3')||pq.tabIndex!==0))pb.push(a.id+' : le ⓘ dans le titre ou pas focusable');
  });
  // deux rangs par rangée dès 1 100 px : les deux premiers des erreurs côte à côte (un par rangée en dessous)
  const e=[...document.querySelectorAll('#st2-erreurs .st2-rgs>.st2-repli')].map(x=>x.getBoundingClientRect());
  return {pb,par,lmax,deux:e.length>1&&Math.abs(e[0].top-e[1].top)<1&&e[1].left>e[0].right,un:e.length>1&&e[1].top>=e[0].bottom-1}});
ok(!RG.pb.length,'chaque rang replié : h3 > button (aria-expanded="false", aria-controls), sa réponse en vue ('+RG.lmax+' caractères au plus, 140 permis), son corps caché, ni p ni élément focusable dans le bouton, son ⓘ à côté'+(RG.pb.length?' : '+RG.pb.slice(0,6).join(' | '):''));
ok(Object.keys(RANGS).every(k=>JSON.stringify(RG.par[k]||[])===JSON.stringify(RANGS[k]))&&Object.keys(RG.par).every(k=>RANGS[k]),'les rangs repliés de chaque partie : '+Object.keys(RG.par).map(k=>k+' '+RG.par[k].map(x=>x.replace(/^st2-b-/,'')).join(', ')).join(' · '));
ok(W>=1100?RG.deux:RG.un,W>=1100?'deux rangs par rangée dès 1 100 px':'sous 1 100 px, un rang par rangée');
// Un clic ouvre un rang ; l'état survit à un nouveau rendu ; un second clic le referme ; fermé, tout le rang est une cible.
const rc1=await p.evaluate(async()=>{const a=document.getElementById('st2-b-perte'), b=a.querySelector('.st2-rg-b');
  a.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,120));
  b.click();const c=document.getElementById(b.getAttribute('aria-controls'));
  const o1={e:b.getAttribute('aria-expanded'),vis:!c.hidden&&c.getBoundingClientRect().height>40,m:!!JSON.parse(localStorage['jd-st2']).det['st2-b-perte']};
  window.stEntree=0;renderStats();await new Promise(r=>setTimeout(r,80));
  const a2=document.getElementById('st2-b-perte'), b2=a2.querySelector('.st2-rg-b');
  const o2={e:b2.getAttribute('aria-expanded'),ouv:a2.classList.contains('ouv'),vis:!document.getElementById(b2.getAttribute('aria-controls')).hidden};
  b2.click();const o3={e:b2.getAttribute('aria-expanded'),cache:document.getElementById(b2.getAttribute('aria-controls')).hidden,m:!JSON.parse(localStorage['jd-st2']).det['st2-b-perte']};
  a2.querySelector(':scope>p.st2-lec').click();const o4=b2.getAttribute('aria-expanded');b2.click();
  return {o1,o2,o3,o4}});
ok(rc1.o1.e==='true'&&rc1.o1.vis&&rc1.o1.m,'un clic ouvre le rang « Après une perte » (aria-expanded, son corps, gardé dans ST2.det sous son id)');
ok(rc1.o2.e==='true'&&rc1.o2.ouv&&rc1.o2.vis,'un nouveau rendu (renderStats) le garde ouvert');
ok(rc1.o3.e==='false'&&rc1.o3.cache&&rc1.o3.m&&rc1.o4==='true','un second clic le referme ; fermé, un clic sur sa réponse l’ouvre');
await p.evaluate(()=>{const b=document.querySelector('#st2-b-duree .st2-rg-b');b.scrollIntoView({block:'center'});b.focus()});
await p.keyboard.press('Enter');await p.waitForTimeout(80);
const kb=await p.evaluate(()=>{const b=document.querySelector('#st2-b-duree .st2-rg-b');return {e:b.getAttribute('aria-expanded'),f:document.activeElement===b}});
await p.keyboard.press(' ');await p.waitForTimeout(80);
const kb2=await p.evaluate(()=>document.querySelector('#st2-b-duree .st2-rg-b').getAttribute('aria-expanded'));
ok(kb.e==='true'&&kb.f&&kb2==='false','au clavier, Entrée ouvre un rang, Espace le referme, le focus reste sur son bouton');
await cap('rangs','#st2-erreurs .st2-rgs');
// Les lectures vides : aucune ne se dessine, la ligne grise de leur partie les nomme.
const vd=await p.evaluate(VIDES=>{const h=document.getElementById('st2');
  const r={};Object.keys(VIDES).forEach(k=>{const s=document.getElementById('st2-'+k), l=s&&s.querySelector('.st2-vides>p'), t=l?l.textContent.replace(/\s+/g,' '):'';
    r[k]={ligne:t,absents:VIDES[k].every(x=>!document.getElementById(x[0])),noms:VIDES[k].every(x=>t.includes(x[1])),der:!!s&&s.querySelector('.st2-blocs').lastElementChild.classList.contains('st2-vides')}});
  return {r,vide:[...new Set(h.innerText.match(/rien à mesurer|Aucun compte tombé|n’a encore de gain à juger|Aucune perte max du jour réglée|Trop peu de bilans du soir/g)||[])]}},VIDES);
ok(!vd.vide.length,'aucun bloc vide en vue (« rien à mesurer », « Aucun compte tombé », « n’a encore de gain à juger »…)'+(vd.vide.length?' : '+vd.vide.join(' | '):''));
ok(Object.values(vd.r).every(o=>o.absents&&o.noms&&o.der),'les lectures sans rien à mesurer ne se dessinent pas ; la partie finit par une ligne grise qui les nomme : « '+(vd.r.comptes||{}).ligne+' »');

// 8. Les statistiques à l'écran suivent le moteur.
await p.evaluate(()=>window.__ouvrir('carte'));await p.waitForTimeout(200);
const vg=await p.evaluate(()=>{const D=window._st2D, E=D.EJ, Q=st2Quart(D.J.map(j=>j.v)), s=document.getElementById('st2-carte'), J=D.J, C=st2CarteDonnees(D);
  let best=null,pire=null;J.forEach(j=>{if(!best||j.v>best.v)best=j;if(!pire||j.v<pire.v)pire=j});
  const k=[...s.querySelectorAll('.st2-rub-ks>.st2-k')].map(c=>({l:c.querySelector('dt').textContent.trim(),v:c.querySelector('dd').textContent.trim(),e:(c.querySelector('.st2-k-s')||{}).textContent||''}));
  const regu=s.querySelector('#st2-b-regu p.st2-lec').textContent, rl=s.querySelector('#st2-b-regu').textContent;
  const pied=[...s.querySelectorAll('.st2-hp .st2-hpc')], small=pied.map(c=>(c.querySelector('small')||{}).textContent||'');
  const leg=s.querySelector('.st2-hleg'), bornes=[...leg.querySelectorAll('.st2-hleg-b>span')].map(e=>e.textContent), S0=C.seuils;
  return {k,att:[E.g+'sur '+E.n,st2M(E.esper,true),st2M(best.v,true),st2M(pire.v,true)],eAtt:[a2Plur(E.p,'rouge','rouges'),'ton P&L divisé par '+a2Plur(E.n,'jour')],
    regu,q:[st2M(Math.round(Q.q1),true),st2M(Math.round(Q.q3),true)],med:st2M(Q.med,true),rl,
    bande:!s.querySelector('.st2-rg,.st2-rg-q,.st2-k-pips'),serie:/Jours verts d’affilée : \d+ au plus · rouges : \d+ au plus · en ce moment : /.test(rl),
    rangee:(s.querySelector('.st2-hpt')||{}).textContent==='Par jour de la semaine'&&pied.length===C.pied.length&&C.pied.every((o,i)=>!o.n||(innerWidth<=640?!small[i]||getComputedStyle(pied[i].querySelector('small')).display==='none':small[i]===a2Plur(o.g,'vert','verts')+' · '+a2Plur(o.p,'rouge','rouges'))),
    // (finition, 1er novembre 2026 : au téléphone, trois bornes — les sept se chevauchaient)
    bornes:bornes.join(' · ')===(st2Mobile()?[-S0[2],0,S0[2]]:[-S0[2],-S0[1],-S0[0],0,S0[0],S0[1],S0[2]]).map(v=>v?st2Ks(v):'0').join(' · ')&&leg.querySelectorAll('.st2-hleg-p .st2-hc').length===9,
    jal:!leg.querySelector('.st2-hj')&&!/paliers/.test(leg.textContent)&&(!s.querySelector('.st2-hc.jal')||/un payout, un compte validé ou cramé ce jour-là/.test(leg.textContent)),
    // (refonte, étape 7) son montant entier, jamais coupé, en 11 px au moins ; une case de 40 px de haut au téléphone
    montants:[...s.querySelectorAll('button.st2-hc[data-kal]')].every(b=>{const x=b.querySelector('b');return !!x&&getComputedStyle(x).display!=='none'&&x.getBoundingClientRect().width>4
      &&x.scrollWidth<=x.clientWidth+0.5&&parseFloat(getComputedStyle(x).fontSize)>=11&&(innerWidth>640||b.getBoundingClientRect().height>=39.5)}),
    jours:!document.getElementById('st2-b-jours')}});
ok(vg.k.map(x=>x.l).join('|')==='Jours verts|Jour moyen|Meilleur jour|Pire jour'&&vg.k.map(x=>nb(x.v)).join('|')===vg.att.map(nb).join('|')&&nb(vg.k[0].e).startsWith(nb(vg.eAtt[0]))&&nb(vg.k[1].e)===nb(vg.eAtt[1]),
  'la carte, ses chiffres (avec des relevés) : '+vg.k.map(x=>x.l+' '+nb(x.v)+' ('+nb(x.e)+')').join(' · '));
ok(vg.rangee&&vg.jours,'la rangée « Par jour de la semaine » : le net de chaque colonne et ses jours verts et rouges'+(W<=640?' (le net seul au téléphone)':'')+' ; le bloc « Les jours de la semaine » d’Horaires n’est plus');
ok(vg.bornes&&vg.jal,'la légende : neuf pastilles et leurs bornes en clair'+(W<=640?' (trois au téléphone)':'')+', le point des jalons expliqué une fois (plus de « paliers » ni de fausses pastilles)');
ok(vg.montants,'chaque case qui a une séance montre son montant entier'+(W<=640?' (au téléphone aussi : 11 px au moins, des cases de 40 px)':''));
ok(vg.q.every(x=>nb(vg.regu).includes(nb(x)))&&/^La moitié de tes jours finit entre /.test(vg.regu)&&nb(vg.rl).includes('Un jour sur deux fait mieux que '+nb(vg.med))&&vg.bande&&vg.serie,
  'ta régularité : « '+vg.regu.trim()+' », la médiane en mots, les séries, sans la bande');
await p.evaluate(()=>window.__ouvrir('edge'));await p.waitForTimeout(200);
// L'équation de ton edge, écrite en mots (refonte, étape 2) : ses deux produits et leur apport en dollars, la ligne qui tombe
// juste, les deux leviers ; plus de jauges, plus de sélecteur « Par trade · Par journée ».
const ve=await p.evaluate(()=>{const D=window._st2D, E=D.ET, eq=document.querySelector('#st2-b-equation .st2-eqm');
  const P=[...eq.querySelectorAll('.st2-eqm-p')].map(x=>({t:x.querySelector('.st2-eqm-t').textContent.replace(/\s+/g,' ').trim(),ap:x.querySelector('em').textContent.trim()}));
  const r=eq.querySelector('.st2-eqm-r b').textContent.trim();
  const num=s=>{const m=String(s).replace(/\s/g,'').match(/([−+-]?)\$([\d,]+(?:\.\d+)?)/);if(!m)return NaN;const v=parseFloat(m[2].replace(/,/g,''));return m[1]==='−'||m[1]==='-'?-v:v};
  const pc=v=>(st2Nb(v,1).replace(/,0$/,'')+'\u00a0%').replace(/\s/g,' ');
  return {P,r,att:st2M(E.esper,true),somme:Math.abs(num(P[0].ap)+num(P[1].ap)-num(r))<0.005,
    g:P[0].t.startsWith(pc(E.taux)+' de trades gagnants')&&P[0].t.endsWith('gain moyen '+st2M(E.moyG)),p:P[1].t.startsWith(pc(E.tauxP)+' de trades perdants')&&P[1].t.endsWith('perte moyenne '+st2M(E.moyP)),
    lec:document.querySelector('#st2-b-equation p.st2-lec').textContent,seuil:st2Pct(E.seuil),ja:document.querySelectorAll('#st2-edge .st2-ja,#st2-edge .st2-jas').length,
    rail:!!document.querySelector('#st2-edge .st2-edm,#st2-edge [onclick*="st2EdgeMode"]'),
    // (refonte, étape 7 — cahier §7.4) au téléphone, l'addition écrite : chaque ligne avec son signe en tête (rien, −, =), à gauche
    // de son terme, son apport à droite ; la dernière ligne « un trade en moyenne »
    signes:(()=>{const o=[...eq.querySelectorAll('i.st2-eqm-o')].filter(i=>getComputedStyle(i).display!=='none'&&i.getBoundingClientRect().width>2).map(i=>i.textContent.trim());
      if(innerWidth>860)return o.join('')==='−=';
      const L=[...eq.querySelectorAll('.st2-eqm-p,.st2-eqm-r')], sg=[...eq.querySelectorAll('i.st2-eqm-o')];
      const ligne=(i,x)=>{const a=i.getBoundingClientRect(), b=x.getBoundingClientRect();return a.top>=b.top-1&&a.bottom<=b.bottom+1&&a.right<=b.left+1};
      const rl=eq.querySelector('.st2-eqm-rl'), ap=[...eq.querySelectorAll('.st2-eqm-p>em')];
      return o.join('')==='−='&&ligne(sg[0],L[1])&&ligne(sg[1],L[2])&&!!rl&&getComputedStyle(rl).display!=='none'&&rl.textContent.trim()==='un trade en moyenne'
        &&ap.every((e,k)=>e.getBoundingClientRect().right>=L[k].getBoundingClientRect().right-1&&e.getBoundingClientRect().left>L[k].querySelector('.st2-eqm-t').getBoundingClientRect().left+40)})()}});
ok(ve.P.length===2&&ve.g&&ve.p&&ve.r===ve.att&&ve.somme,'l’équation de ton edge, en mots : '+ve.P.map(x=>x.t+' ('+x.ap+')').join(' − ')+' = '+ve.r+' par trade ; la ligne tombe juste');
ok(ve.signes,W>860?'ses signes − et = entre ses termes':'au téléphone, posée comme une addition écrite : chaque ligne et son signe (rien, −, =), son apport à droite, « = un trade en moyenne »');
ok(nb(ve.lec).includes(nb(ve.seuil))&&/^(Pour ne plus perdre : .+ de trades gagnants avec ces montants, ou un gain moyen de \$[\d.,]+ avec .+ de gagnants\.|Ta marge : |Tu gagnes avec |Pile ce qu’il te faut)/.test(nb(ve.lec))&&!ve.ja&&!ve.rail,
  'ses leviers : « '+nb(ve.lec).trim()+' » ; ni jauges, ni « Par trade · Par journée »');
await p.evaluate(()=>window.__ouvrir('quand'));await p.waitForTimeout(200);
const vq=await p.evaluate(()=>{const D=window._st2D, HD=st2HorDsc(D), T=D.T;
  const ins=T.filter(t=>t.pSec>=15.5*3600&&t.pSec<17.5*3600).length;
  return {ins:HD.ins.length,att:ins,hors:HD.hors.length,attH:T.length-ins,sans:HD.sans,lec:document.querySelector('#st2-b-hor p.st2-lec').textContent,pc:st2Pct(ins/T.length*100),
    tz:(document.querySelector('#st2-quand .st2-tz')||{}).textContent||'',tzTip:(e=>e?ST2_TIPS[+e.getAttribute('data-st')]||'':'')(document.querySelector('#st2-quand .st2-tz'))}});
ok(vq.ins===vq.att&&vq.hors===vq.attH&&vq.sans===0&&nb(vq.lec).includes(nb(vq.pc)),'horaires de la Discipline : '+vq.ins+' trades dans 15:30 → 17:30 (heure de Paris), '+vq.hors+' dehors — « '+vq.lec.slice(0,60)+'… »');
ok(vq.tz.trim()==='heures de Paris'&&/heure de Chicago/.test(vq.tzTip),'pastille « heures de Paris », la conversion depuis l’heure de Chicago dans sa bulle');
// L'horloge, les jours de la semaine : zéro net, graduations, barres à l'échelle et posées sur le zéro.
const dg=await p.evaluate(()=>{
  const out={};
  ['#st2-quand .st2-ho-gr'].forEach(sel=>{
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
  // (le décalage du jour : +7 h, +6 h la semaine où l'Europe a changé d'heure et pas Chicago)
  const hh=(tz,d)=>+new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',hourCycle:'h23'}).format(d), dec=iso=>{const d=new Date(iso+'T17:00:00Z');return (hh('Europe/Paris',d)-hh('America/Chicago',d)+24)%24};
  out.paris=D.T.every(t=>t.pSec===((coachSec(t.t0)+dec(t.date)*3600)%86400));return out});
const H1=dg['#st2-quand .st2-ho-gr'];
ok(H1&&H1.zero&&H1.ys.includes('$0')&&!H1.petites&&H1.arr&&H1.cale,'horloge : zéro net, graduations ('+(H1&&H1.ys.join(' '))+'), barres à l’échelle (arrondies de 4 px loin du zéro) posées sur le zéro');
ok(H1&&[H1.top,H1.pire].every(x=>!/solid|dashed|dotted|double/.test(x)),'horloge : ni cercle sur la meilleure colonne, ni sur la pire (le style Apple)');
ok(dg.ax.length===dg.heures||(W<=640&&dg.ax.length>=Math.ceil(dg.heures/2)),'horloge : les heures sur l’axe ('+dg.ax.join(' ')+')');
ok(await p.evaluate(()=>!document.querySelector('#st2-quand .st2-jw-gr')&&!document.getElementById('st2-b-jours')),'Horaires sans « Les jours de la semaine » (la rangée de la carte dit les mêmes nets)');
ok(dg.paris,'chaque trade est placé à l’heure de Paris (+7 h depuis Chicago, +6 h la semaine où seule l’Europe a changé d’heure)');
await p.evaluate(()=>window.__ouvrir('erreurs'));await p.waitForTimeout(200);
const vr=await p.evaluate(()=>{const D=window._st2D, K=D.cts, L=K.fuites.concat(K.pistes), SV=st2Surtrading(D), DL=st2Dll(D), TG=st2Tailles(D);
  const dv=[...document.querySelectorAll('#st2-b-nb .st2-sub:first-child .st2-dv')];
  return {badge:+(document.querySelector('#st2-b-liste h3 .a2-n')||{}).textContent,L:L.length,
    lignes:document.querySelectorAll('#st2-b-liste ol.st2-err:not(.forces):not(.surv)>li').length,
    ordre:[...document.querySelectorAll('#st2-b-liste ol.st2-err:not(.forces):not(.surv) .st2-err-t')].map(e=>e.textContent).join('|')===L.slice(0,ST2.cts?L.length:4).map(c=>c.titre).join('|'),
    surv:document.querySelectorAll('#st2-b-liste ol.st2-err.surv>li').length,survAtt:Math.min(3,(K.surv||[]).length),survRegle:document.querySelectorAll('#st2-b-liste ol.st2-err.surv .st2-ct-mini').length,
    nb:dv.length,G:SV.G.length,peu:dv.filter(x=>x.classList.contains('peu')).length,peuAtt:SV.G.filter(o=>o.n<SV.min).length,
    dll:document.querySelectorAll('#st2-comptes #st2-b-dll .st2-dll-b i').length,dllL:DL.L.length,dllLec:document.querySelector('#st2-b-dll p.st2-lec').textContent,dllE:!!document.querySelector('#st2-erreurs #st2-b-dll'),
    np:DL.proche.length,nd:DL.dep.length,
    tai:document.querySelector('#st2-b-taille').textContent,gros:TG.gros.length?TG.gros.length+' fois sur '+TG.apres:'jamais grossi',
    dur:document.querySelector('#st2-b-duree p.st2-lec').textContent,
    rep:document.querySelector('#st2-erreurs p.st2-rep').textContent}});
ok(vr.badge===vr.L&&vr.lignes===Math.min(4,vr.L)&&vr.ordre,'le classement de tes erreurs : '+vr.L+' (celles qui tiennent), de la plus chère à la moins chère, 4 puis « Voir les autres »');
ok(vr.surv===vr.survAtt&&vr.survRegle===0,'« À surveiller · pas encore net » : '+vr.surv+' ligne(s) grise(s), sans « Ajouter cette règle »');
ok(/^Ton erreur la plus chère : /.test(vr.rep)&&(vr.L<2||new RegExp((vr.L-1===1?'Une autre':(vr.L-1)+' autres')+' (est|sont) classée').test(vr.rep)),'la réponse compte les mêmes erreurs que le classement (« '+vr.rep+' »)');
ok(vr.nb===vr.G&&vr.peu===vr.peuAtt,'sur-trading : une ligne par groupe de séances ('+vr.nb+'), les groupes de moins de 3 séances en gris « trop peu » ('+vr.peu+')');
ok(vr.dll===vr.dllL&&!vr.dllE&&(vr.np||vr.nd?/frôlé|atteinte/.test(vr.dllLec):/Jamais au-delà de 80/.test(vr.dllLec)),'perte max du jour, dans Tes comptes (une règle de compte) : une barre par séance ('+vr.dll+'), « '+vr.dllLec+' »');
ok(nb(vr.tai).includes(vr.gros),'taille qui grossit après une perte : « '+vr.gros+' »');
ok(/(Tu gardes tes perdants|Tu coupes vite|à peu près autant|Trop peu)/.test(vr.dur),'durées : « '+vr.dur.slice(0,70)+'… »');
await p.evaluate(()=>window.__ouvrir('comptes'));await p.waitForTimeout(200);
const vc=await p.evaluate(()=>{const D=window._st2D, C=st2Constance(D);
  return {r:[...document.querySelectorAll('#st2-comptes .st2-ring .st2-ring-l')].map(e=>e.textContent),pf:document.querySelectorAll('#st2-comptes .st2-pf2-r').length,
    cs:[...document.querySelectorAll('#st2-b-const .st2-cs-v')].map(e=>e.textContent.replace(/\s/g,' ')),att:C.slice(0,6).map(o=>st2Pct(o.part).replace(/\s/g,' ')),
    hors:C.filter(o=>!D.F.comptes.some(x=>x.cle===o.cle)).length,
    lg:[...document.querySelectorAll('#st2-comptes .jd-flogo')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&Math.abs(r.width-r.height)>1}).length}});
ok(vc.r.length===3&&/Challenge/.test(vc.r[0])&&/Financé/.test(vc.r[1])&&/Live/.test(vc.r[2])&&vc.pf>=3,'comptes : 3 anneaux ('+vc.r.join(' · ')+'), '+vc.pf+' prop firms');
ok(JSON.stringify(vc.cs)===JSON.stringify(vc.att)&&vc.hors===0,'règle de constance : les comptes en cours de la période, leur part de la meilleure journée ('+(vc.cs.join(' · ')||'aucun')+')');
ok(vc.lg===0,'aucun logo de firme étiré');
// Tes comptes (refonte, étape 2) : un par un (rangés par phase, puis par P&L ; leur état ; « Fiche »), ce qu'ils deviennent —
// depuis le début quand la période n'a tranché aucun compte — à côté de ta perte max du jour, Par prop firm en deux colonnes.
const pc2=await p.evaluate(()=>{const D=window._st2D, s=document.getElementById('st2-comptes'), iss=document.getElementById('st2-b-issues');
  const fin=l=>l.some(o=>o.val||o.cram||o.paye);
  const lignes=[...s.querySelectorAll('#st2-b-parcompte li.st2-pc-r')], C=D.F.comptes;
  const rg=o=>o.ph==='challenge'?0:o.ph==='live'?2:1, att=[...C].sort((a,b)=>rg(a)-rg(b)||b.net-a.net||String(a.nom).localeCompare(String(b.nom)));
  // (finition, 1er novembre 2026 : plus de ligne de la période — la réponse de Comptes la dit — ; la conclusion, qui redisait les
  // anneaux, est lue par un lecteur d'écran ; le ⓘ du titre dit comment un compte se termine)
  const tt=iss.querySelector(':scope>.st2-bl-h .st2-tt-t');
  return {sansFin:!fin(C),depuis:/Depuis le début/.test(iss.querySelector('.st2-bl-h').textContent)&&!/aucun terminé/.test(((iss.querySelector('.st2-iss-per')||{}).textContent||''))
      &&/^Depuis le début, /.test(iss.querySelector('p.st2-lec.st2-sr').textContent)&&!!tt&&/est terminé quand/.test(window.__txt(ST2_TIPS[+tt.getAttribute('data-st')])),
    duo:iss.parentElement.classList.contains('st2-duo')&&iss.parentElement.contains(document.getElementById('st2-b-dll')),
    ordre:lignes.map(l=>l.querySelector('.st2-pc-n b').textContent).join('|')===att.slice(0,8).map(o=>o.nom).join('|'),
    fiche:lignes.length>0&&lignes.every(l=>{const b=l.querySelector('button.st2-pc-f[data-fiche]');return !!b&&!!getUserData().accounts[b.getAttribute('data-fiche')]&&!b.querySelector('p,[tabindex]')}),
    etats:lignes.every(l=>/^(en cours|validé|cramé|payé)$/.test(l.querySelector('.st2-pc-e').textContent)),
    groupes:[...s.querySelectorAll('#st2-b-parcompte h4.st2-pc-h')].map(h=>h.textContent.replace(/\s*\d+$/,'').trim()).join('|'),
    lec:document.querySelector('#st2-b-parcompte p.st2-lec').textContent,
    ordreBlocs:[...s.querySelectorAll('.st2-bloc')].map(b=>b.id).slice(0,4).join()==='st2-b-parcompte,st2-b-issues,st2-b-dll,st2-b-firmes'}});
ok(pc2.sansFin&&pc2.depuis,'ce que deviennent tes comptes : aucun compte terminé sur les 30 jours du test, les anneaux lisent tes comptes depuis le début (la pastille « Depuis le début » ; ni ligne de la période ni conclusion en vue ; le ⓘ dit comment un compte se termine)');
ok(pc2.duo&&pc2.ordreBlocs,'tes comptes un par un, puis ce qu’ils deviennent et ta perte max du jour côte à côte, puis Par prop firm');
ok(pc2.ordre&&pc2.fiche&&pc2.etats&&/^(Ton meilleur compte|Le plus en perte|Un seul compte tradé)/.test(pc2.lec.trim()),'tes comptes, un par un : rangés par phase ('+pc2.groupes+') puis par P&L, leur état, « Fiche » — « '+pc2.lec.trim()+' »');
const fi=await p.evaluate(async()=>{const b=document.querySelector('#st2-b-parcompte button.st2-pc-f');const k=b.getAttribute('data-fiche');b.click();await new Promise(r=>setTimeout(r,500));
  const r={k,vue:currentView,hash:location.hash,cur:typeof currentAccount!=='undefined'?currentAccount:''};switchView('stats');await new Promise(r=>setTimeout(r,600));return r});
ok(fi.cur===fi.k&&fi.vue==='account','« Fiche » ouvre la fiche du compte ('+fi.k+')');
await p.evaluate(()=>window.__ouvrir('comptes'));await p.waitForTimeout(200);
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
await p.evaluate(()=>{window.__ouvrir('carte');window.scrollTo(0,0)});await p.waitForTimeout(200);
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
await p.evaluate(()=>{
// (refonte, étape 4) Les mots et les couleurs de « Mes trades », sur l'état affiché : le texte en vue (sans ce que lit
// seulement un lecteur d'écran), ses mots interdits ; chaque écart (une flèche, ou « = stable ») ; les textes verts ou rouges.
window.__mc=()=>{
  const h=document.getElementById('st2');if(!h)return {mots:[],mauv:[],col:[],n:0,etq:[]};
  const L=[];const w=n=>{for(const k of n.childNodes){if(k.nodeType===3){const t=k.textContent.trim();if(t)L.push(t)}
    else if(k.nodeType===1){if(k.classList.contains('st2-sr')||k.hidden)continue;const c=getComputedStyle(k);if(c.display==='none'||c.visibility==='hidden')continue;w(k)}}};w(h);
  const txt=L.join(' ⏎ '), mots=[];
  ['journées?','espérance','plus gros recul','fuites?','cumul','médiane','paliers?','réussite','échec','tranches?','clip','ta meilleure taille','par journée'].forEach(m=>{
    const re=new RegExp('(?<![\\p{L}])'+m+'(?![\\p{L}])','giu');let x;while((x=re.exec(txt)))mots.push(m+' ⟶ …'+txt.slice(Math.max(0,x.index-36),x.index+36).replace(/ ⏎ /g,' | ')+'…')});
  ['/trade','/séance'].forEach(m=>{const i=txt.indexOf(m);if(i>=0)mots.push(m+' ⟶ …'+txt.slice(Math.max(0,i-36),i+36).replace(/ ⏎ /g,' | ')+'…')});
  const vu=e=>{if(e.closest('.st2-sr,[hidden]'))return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const dl=[...h.querySelectorAll('i.st2-up,i.st2-dn,i.st2-eg,i.st2-ng,i.st2-nv')].filter(vu).filter(i=>/^([▲▼]|= stable)/.test(i.textContent.trim()));
  const mauv=[];dl.forEach(i=>{const t=i.textContent.replace(/\s+/g,' ').trim(), c=i.className, usd=/\$/.test(t);
    if(/st2-(up|dn)/.test(c)){if(!usd)mauv.push('écart en couleur sans dollar : '+t);else if((/st2-up/.test(c)&&!/^▲ \+\$/.test(t))||(/st2-dn/.test(c)&&!/^▼ −\$/.test(t)))mauv.push('le signe ne suit pas la couleur : '+c+' '+t)}
    else if(/^[▲▼]/.test(t)&&!/st2-ng/.test(c))mauv.push('écart sans dollar hors st2-ng : '+c+' '+t);
    else if(/^[▲▼]/.test(t)&&usd&&!/pas encore net/.test((i.nextElementSibling||{}).textContent||''))mauv.push('écart en dollars gris : '+t)});
  const G='rgb(48, 209, 88)', R='rgb(255, 69, 58)', col=[];
  h.querySelectorAll('*').forEach(e=>{if(!vu(e))return;const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();if(!own)return;
    const c=getComputedStyle(e).color;if(c!==G&&c!==R)return;if(/\$/.test(e.textContent))return;
    if(e.closest('.st2-kc-pf dd'))return;
    col.push((c===G?'vert ':'rouge ')+e.tagName.toLowerCase()+'.'+String(e.className).replace(/\s+/g,'.')+' «'+e.textContent.trim().slice(0,40)+'» @'+((e.closest('[id]')||{}).id||''))});
  const etq=[...h.querySelectorAll('#st2-verdict .st2-ks4>.st2-k,#st2-carte .st2-rub-ks>.st2-k,#st2-semaine .st2-k,#st2-argent .st2-rub-ks>.st2-k,#st2-b-payouts .sta-mini>div')].filter(vu).map(k=>{
    const s=k.querySelector(':scope>.st2-k-s')||k.querySelector(':scope>span'), t=s?s.textContent.replace(/\s+/g,' ').trim():'', lab=(k.querySelector('dt')||{}).textContent||'';
    return {lab:lab.trim(),t,ok:!!t&&t.length<=32&&(!/\.$/.test(t)||/(^|\s)\p{L}{2,5}\.$/u.test(t))}});
  return {mots,mauv,col,n:dl.length,etq,lab:[...h.querySelectorAll('#st2-verdict .st2-ks4 dt')].map(e=>e.textContent.trim()).join('|')};
};
// (refonte, étape 5 — cahier §4.4) Les deux signes sur l'état affiché. Chaque terme de ST2_DEF lu en vue (hors des titres, des
// boutons, des pastilles, de ce qui ne se lit pas et des cibles d'explication) a son souligné dans sa partie (le mot du coach
// compte dans « L'essentiel ») ; chaque bulle d'explication a son ⓘ (la couverture : ses mots soulignés) ; un souligné calculé
// en pointillés, jamais dans un bouton, autonome (role=button, tabindex, « … : définition », sa bulle) ou libellé d'une cible
// qui a déjà sa bulle ; aucune bulle de plus de 280 caractères.
window.__signes=()=>{
  const h=document.getElementById('st2'), out={termes:[],pq:[],def:[],tips:[],n:0,npq:0};if(!h)return out;
  // (en vue : rendu sur plus de 2 px — un libellé masqué pour l'œil, lu par un lecteur d'écran, n'est pas en vue)
  const vu=e=>{if(e.closest('.st2-sr,[hidden]'))return false;const r=e.getBoundingClientRect();if(r.width<=2||r.height<=2)return false;const c=getComputedStyle(e);return c.visibility!=='hidden'};
  const HORS='h1,h2,h3,h4,h5,h6,button,a,nav,svg,[role="button"]:not(.st2-def),[role="tab"],[role="tooltip"],[aria-hidden="true"],.st2-sr,[hidden],.ap-badge,.st2-court,.st2-fi,.st2-hj,.st2-hg,.st2-sc,.st2-cb,.st2-s-mot,.st2-tt-t:not(.st2-cov)';
  const G=[['st2-verdict','st2-faire'],['st2-carte'],['st2-comptes'],['st2-argent'],['st2-edge'],['st2-quand'],['st2-erreurs']];
  const ids=Object.keys(ST2_DEF).filter(k=>ST2_DEF[k].f);
  G.forEach(g=>{const P=g.map(i=>document.getElementById(i)).filter(Boolean);if(!P.length)return;
    const soul={};P.forEach(x=>x.querySelectorAll('.st2-def[data-def]').forEach(e=>{if(vu(e))soul[e.getAttribute('data-def')]=1}));
    const lus={};
    P.forEach(x=>{const w=document.createTreeWalker(x,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const el=n.parentElement;if(!el||el.closest(HORS)||!n.data.trim()||!vu(el))continue;
      ids.forEach(id=>{const re=new RegExp('(?<![\\p{L}])(?:'+ST2_DEF[id].f+')(?![\\p{L}])','iu');if(re.test(n.data)&&!lus[id])lus[id]=n.data.trim().slice(0,50)})}});
    Object.keys(lus).forEach(id=>{if(!soul[id])out.termes.push(g[0].replace('st2-','')+' › '+id+' « '+lus[id]+' »')});
  });
  // le ⓘ : chaque cible d'explication en vue (le titre d'un bloc, le verdict, le chiffre du coach, le titre d'une erreur)
  h.querySelectorAll('.st2-tt-t[data-st]').forEach(t=>{if(!vu(t))return;
    if(t.classList.contains('st2-pq-s')){if(!t.querySelector('svg.st2-pq'))out.pq.push('ⓘ vide : '+t.getAttribute('aria-label'));return}
    if(t.classList.contains('st2-cov')){if(!t.querySelector('.st2-def'))out.pq.push('la couverture sans ses mots soulignés');return}
    const q=t.querySelector(':scope>svg.st2-pq');if(!q){out.pq.push('sans ⓘ : « '+t.textContent.trim().slice(0,40)+' »');return}
    const c=getComputedStyle(q), r=q.getBoundingClientRect();out.npq++;
    if(c.color!=='rgb(142, 142, 147)'||Math.round(r.width)!==15||q.getAttribute('aria-hidden')!=='true')out.pq.push('ⓘ mal dessiné : '+c.color+' '+r.width+' px « '+t.textContent.trim().slice(0,30)+' »')});
  // le titre d'un bloc qui a une explication : son ⓘ dans son .st2-tt-t (ou à côté du bouton d'un rang)
  h.querySelectorAll('.st2-bloc').forEach(b=>{if(!vu(b))return;const x=b.querySelector(':scope>.st2-bl-h .st2-tt-t');
    if(x&&!x.querySelector('svg.st2-pq'))out.pq.push(b.id+' : explication sans ⓘ')});
  // les soulignés
  h.querySelectorAll('.st2-def').forEach(d=>{const c=getComputedStyle(d), id=d.getAttribute('data-def');
    if(vu(d)){out.n++;if(!c.textDecorationLine.includes('underline')||c.textDecorationStyle!=='dotted')out.def.push('souligné non pointillé : « '+d.textContent+' »')}
    if(!ST2_DEF[id])out.def.push('terme inconnu : '+id);
    if(d.closest('button')||d.parentElement.closest('[role="button"],a'))out.def.push('souligné dans un bouton : « '+d.textContent+' »');
    if(d.querySelector('.st2-def,[tabindex],button,a'))out.def.push('un souligné dans un souligné : « '+d.textContent+' »');
    if(d.getAttribute('role')==='button'){if(d.tabIndex!==0||!d.hasAttribute('data-st')||d.getAttribute('aria-label')!==ST2_DEF[id].t.replace(/&amp;/g,'&')+' : définition')out.def.push('terme autonome mal formé : « '+d.textContent+' »')}
    else if(d.hasAttribute('tabindex')||!d.parentElement.closest('[data-st]'))out.def.push('libellé souligné hors d’une cible à bulle : « '+d.textContent+' »')});
  // jamais un élément focusable dans un bouton
  h.querySelectorAll('button [tabindex],button a,button button,button [data-st]').forEach(e=>out.def.push('focusable dans un bouton : '+e.tagName+'.'+e.className));
  // les bulles : 280 caractères au plus (le texte d'une bulle, sans le geste qu'elle indique)
  ST2_TIPS.forEach((t,i)=>{const d=document.createElement('div');d.innerHTML=t;const x=d.textContent.replace(/\s+/g,' ').trim();if(x.length>280)out.tips.push(x.length+' « '+x.slice(0,60)+'… »')});
  return out;
};
});
// Les mots et les couleurs sur l'état affiché, tous les rangs et tous les détails ouverts (puis refermés comme ils étaient).
const motsCouleurs=async nom=>{
  await p.evaluate(async()=>{window.__mcF=[...document.querySelectorAll('#st2 .st2-repli:not(.ouv)')].map(a=>a.id);window.__mcD=[];
    document.querySelectorAll('#st2 .st2-pl').forEach(e=>e.classList.add('vu','fini'));window.__mcF.forEach(id=>st2RangOuvrir(id));
    for(let i=0;i<6;i++){const b=[...document.querySelectorAll('#st2 [data-det][aria-expanded="false"]')];if(!b.length)break;b.forEach(x=>{window.__mcD.push(x.getAttribute('data-det'));try{x.click()}catch(e){}});await new Promise(r=>setTimeout(r,120))}
    document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})});
  await p.waitForTimeout(300);
  const R=await p.evaluate(()=>window.__mc()), SG=await p.evaluate(()=>window.__signes());
  await p.evaluate(()=>{(window.__mcD||[]).forEach(k=>{const b=document.querySelector('#st2 [data-det="'+k+'"][aria-expanded="true"]');if(b)b.click()});
    (window.__mcF||[]).forEach(id=>{const a=document.getElementById(id);if(a&&a.classList.contains('ouv'))st2RangBascule(id)})});
  ok(!R.mots.length,'les mots ('+nom+') : ni journée, espérance, plus gros recul, fuite, cumul, médiane, paliers, réussite, échec, tranche, clip, « ta meilleure taille », « par journée », /trade ni /séance en vue'+(R.mots.length?' : '+R.mots.slice(0,4).join(' | '):''));
  ok(!R.mauv.length&&!R.col.length,'les couleurs ('+nom+', '+R.n+' écarts) : un écart en dollars prend la couleur de son signe, un écart sans dollar est gris ; aucun texte vert ou rouge sans montant (hors profit factor)'+(R.mauv.length||R.col.length?' : '+R.mauv.concat(R.col).slice(0,4).join(' | '):''));
  ok(R.etq.length>=4&&R.etq.every(e=>e.ok),'les étiquettes ('+nom+') : '+R.etq.length+' chiffres clés, chacun nommé en mots simples sous sa valeur (32 caractères au plus, sans point final)'+(R.etq.every(e=>e.ok)?'':' : '+R.etq.filter(e=>!e.ok).map(e=>e.lab+' « '+e.t+' »').join(' | ')));
  // (refonte, étape 5) les deux signes, tous les rangs et les détails ouverts
  ok(!SG.termes.length,'les soulignés ('+nom+', '+SG.n+' en vue) : chaque terme du jargon en vue a sa définition, une fois par partie'+(SG.termes.length?' : '+SG.termes.slice(0,5).join(' | '):''));
  ok(!SG.pq.length&&!SG.def.length,'les deux signes ('+nom+') : chaque bulle d’explication a son ⓘ ('+SG.npq+'), chaque souligné est bien formé, jamais dans un bouton'+(SG.pq.length||SG.def.length?' : '+SG.pq.concat(SG.def).slice(0,5).join(' | '):''));
  ok(!SG.tips.length,'les bulles ('+nom+') : 280 caractères au plus'+(SG.tips.length?' : '+SG.tips.slice(0,3).join(' | '):''));
  return R};
const fs=await p.evaluate(()=>{
  const nb=s=>String(s).replace(/\s+/g,' ').trim(), vu=window.__vu, tip=window.__tip;
  const v=document.getElementById('st2-verdict'), fa=document.getElementById('st2-faire');
  // (la preuve de la force : seulement quand une force passe et que la carte « À garder » est là)
  const caches=['#st2-verdict .st2-ve-p','#st2-verdict .st2-ks4 .st2-k-l','#st2-faire .st2-ct-src','#st2-faire .st2-ct-s','#st2-faire .st2-ct-p'].filter(s=>s!=='#st2-faire .st2-ct-p'||!!document.querySelector('#st2-faire .st2-ct.force'));
  const enVue=caches.filter(s=>[...document.querySelectorAll(s)].some(vu)), absents=caches.filter(s=>!document.querySelector(s));
  // (la pastille « À jour » n'est plus : la couverture du pupitre porte sa bulle, « Recalculé à chaque saisie · heures de Paris »)
  const cv=v.querySelector('.st2-cov'), aj=tip(cv);
  const vt=v.querySelector('h2.st2-ve-v .st2-tt-t'), vp=v.querySelector('.st2-ve-p');
  const ks=[...v.querySelectorAll('.st2-ks4>.st2-k')].map(c=>({tip:tip(c),lec:nb((c.querySelector('.st2-k-l')||{}).textContent||'')}));
  const fF=fa.querySelector('.st2-ct.faire .st2-ct-m b'), gF=fa.querySelector('.st2-ct.force .st2-ct-m b'), gP=fa.querySelector('.st2-ct.force .st2-ct-p');
  // restent en vue : le net, son écart, le verdict, les quatre valeurs et leur écart, le geste, la force, leurs chiffres
  const restent=[v.querySelector('.st2-net'),v.querySelector('.st2-s-cmp'),v.querySelector('h2.st2-ve-v'),v.querySelector('.st2-cov'),...v.querySelectorAll('.st2-ks4 dd'),...v.querySelectorAll('.st2-ks4 .st2-dl'),
    fa.querySelector('.st2-ct.faire .st2-ct-f>b'),fF,fa.querySelector('.st2-ct-r'),fa.querySelector('.st2-ct.force h3'),gF,fa.querySelector('.st2-or')].filter(Boolean);
  return {enVue,absents,n:caches.length,
    ajour:/Recalculé à chaque saisie · heures de Paris/.test(aj)&&cv.tabIndex===0&&!document.querySelector('#st2 .st2-ajour,#st2 .st2-cov0'),
    verdict:!vp||(!!vt&&tip(vt).includes(nb(vp.textContent))),
    ks:ks.length===4&&ks.every(k=>k.lec&&k.tip.includes(k.lec)),
    faire:!!fF&&vu(fF)&&/Elle vise ton erreur la plus chère/.test(tip(fF))&&fF.tabIndex===0,
    garde:!gF||(vu(gF)&&!!gP&&tip(gF).includes(nb(gP.textContent))),
    restent:restent.length>=14&&restent.every(vu),nRestent:restent.length}});
ok(!fs.absents.length&&!fs.enVue.length,'la forme simplifiée : la phrase du verdict, la lecture des chiffres clés, d’où vient le geste, et la preuve de la force ne se voient plus et restent lus par un lecteur d’écran'+(fs.enVue.length?' — encore en vue : '+fs.enVue.join(', '):'')+(fs.absents.length?' — absents : '+fs.absents.join(', '):''));
ok(fs.ajour&&fs.verdict&&fs.ks&&fs.faire&&fs.garde,'rien n’est perdu : « Recalculé à chaque saisie » dans la bulle de la couverture (plus de pastille « À jour »), la phrase du verdict dans la sienne, la lecture de chaque chiffre clé dans sa bulle, d’où vient le geste et la preuve de la force dans la bulle de leur chiffre'+(fs.ajour&&fs.verdict&&fs.ks&&fs.faire&&fs.garde?'':' '+JSON.stringify(fs)));
ok(fs.restent,'restent en vue : le net, son écart, le verdict, la couverture, les quatre valeurs et leur écart, le geste et son chiffre, sa règle, la force et son chiffre, l’action dorée ('+fs.nRestent+')');
// Rubrique par rubrique : la conclusion courte en vue ; ce qui l'explique dans la bulle du titre du bloc (et lu par un
// lecteur d'écran) ; ce qui redit les chiffres d'à côté, lu par un lecteur d'écran seulement.
const fsR={}, MESURE={};
// (la mesure : tous les rangs repliés fermés, comme à l'arrivée)
await p.evaluate(()=>window.__fermer());
for(const id of ['verdict','faire','carte'].concat(RUBS)){
  await p.evaluate(id=>{window.__ouvrir(id,true);window.scrollTo(0,0)},id);await p.waitForTimeout(150);
  fsR[id]=await p.evaluate(id=>{
    const s=document.getElementById('st2-'+id), out={pb:[],tips:0,lecMax:0,lecMaxTxt:''};
    s.querySelectorAll('.st2-bloc').forEach(b=>{
      const P=b.querySelector(':scope>p.st2-lec'), tt=b.querySelector(':scope>.st2-bl-h .st2-tt-t');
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
    // la rangée « Par jour de la semaine » de la carte : ses jours verts et rouges aussi dans la bulle de chaque colonne
    s.querySelectorAll('.st2-hpc[data-st]').forEach(c=>{if(!/jours? tradés? : \d+ verts? · \d+ rouges?|Aucun jour tradé/.test(window.__tip(c)))out.pb.push('jour de la semaine sans ses verts et rouges dans sa bulle')});
    // les jours d'annonce : le compte cramé dans la bulle de la colonne
    s.querySelectorAll('.st2-an-c').forEach(c=>{if(!/cramé|aucune journée/i.test(window.__tip(c)))out.pb.push('annonce : le compte cramé hors de la bulle')});
    out.vis=window.__vis(s).length;out.h=Math.round(s.getBoundingClientRect().height);
    return out},id);
  MESURE[id]={texte:fsR[id].vis,hauteur:fsR[id].h,bulles:fsR[id].tips,conclusion:fsR[id].lecMax};
}
// La page entière : son texte en vue, sa hauteur, les blocs ouverts (un rang fermé ne compte pas), les graphiques en vue (un
// graphique dessiné en HTML — courbe, code-barres, carte, listes, barres, anneaux — ou un SVG de 40 × 24 px au moins).
MESURE.page=await p.evaluate(()=>{const h=document.getElementById('st2'), cache=e=>!!e.closest('[hidden],.st2-sr')||!e.getClientRects().length;
  const G='.st2-sc,.st2-cb,.st2-hg,.st2-dvs,.st2-dll,.st2-dg,.st2-ls-b,.st2-hb,.st2-ring,.sta-gr,.sta-ns,.st2-css,.st2-an2,.st2-plage';
  const html=[...h.querySelectorAll(G)].filter(e=>!cache(e)&&!e.parentElement.closest(G));
  const svg=[...h.querySelectorAll('svg')].filter(s=>!s.parentElement.closest('svg')&&!s.closest(G)&&!cache(s)&&(r=>r.width>=40&&r.height>=24)(s.getBoundingClientRect()));
  return {texte:window.__vis(h).length,hauteur:document.documentElement.scrollHeight,
    ouverts:[...h.querySelectorAll('.st2-bloc')].filter(b=>!cache(b)&&!(b.classList.contains('st2-repli')&&!b.classList.contains('ouv'))).length,graphiques:html.length+svg.length,
    // (refonte, étape 5) les deux signes en vue : les termes soulignés, les ⓘ ; et, pour mémoire, les bulles sans aucun signe
    // (hors des graphiques, des cases, des boutons et des pastilles : une tuile, une ligne, une colonne sans terme du jargon)
    ...(()=>{const v=e=>!cache(e)&&(r=>r.width>2&&r.height>2)(e.getBoundingClientRect());
      return {soulignes:[...h.querySelectorAll('.st2-def')].filter(v).length,pq:[...h.querySelectorAll('svg.st2-pq')].filter(v).length,
        sansSigne:[...h.querySelectorAll('[data-st]')].filter(e=>v(e)&&!e.matches('.st2-def,.ap-badge,button,[role="button"]')&&!e.closest(G)&&!e.querySelector('.st2-def,svg.st2-pq')).length}})()}});
const pbs=Object.entries(fsR).flatMap(([id,o])=>o.pb.map(x=>id+' › '+x));
ok(!pbs.length,'chaque bloc : sa conclusion en vue, ce qui l’explique dans la bulle de son titre et lu par un lecteur d’écran ; preuves des erreurs, vertes des jours, comptes cramés des annonces dans leur bulle'+(pbs.length?' : '+pbs.slice(0,6).join(' | '):''));
const lecMax=Math.max(...Object.values(fsR).map(o=>o.lecMax));
ok(lecMax<=200,'chaque conclusion en vue tient en une ou deux lignes (la plus longue : '+lecMax+' caractères)'+(lecMax>200?' : '+Object.values(fsR).find(o=>o.lecMax===lecMax).lecMaxTxt:''));
// (refonte, étape 7 — cahier §7.3) La taille des caractères en vue : la part à 12 px ou moins, ceux sous 11 px ; les rails qui
// défilent à l'horizontale.
Object.assign(MESURE.page,await p.evaluate(()=>{const h=document.getElementById('st2'), tw=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n,tot=0,p12=0,p11=0;const ex=[];
  while((n=tw.nextNode())){const t=n.textContent.replace(/\s+/g,'');if(!t)continue;const e=n.parentElement;if(!e||e.closest('[hidden],.st2-sr'))continue;
    const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(b.width<1||b.height<1)continue;
    const fs=parseFloat(c.fontSize);tot+=t.length;if(fs<=12.05)p12+=t.length;if(fs<10.95){p11+=t.length;if(ex.length<4)ex.push(t.slice(0,20)+' '+fs+'px')}}
  const rails=[...h.querySelectorAll('*')].filter(e=>/(auto|scroll)/.test(getComputedStyle(e).overflowX)&&e.scrollWidth>e.clientWidth+1&&e.getClientRects().length).map(e=>String(e.className).split(' ')[0]);
  return {pc12:Math.round(p12/tot*1000)/10,sous11:p11,sous11ex:ex,rails}}));
console.log('MESURE',JSON.stringify(MESURE));
ok(!MESURE.page.rails.length,'aucun rail qui défile à l’horizontale dans la page'+(MESURE.page.rails.length?' : '+MESURE.page.rails.join(', '):''));
if(W<=640){
  ok(MESURE.page.pc12<=10&&MESURE.page.sous11===0,'au téléphone, '+MESURE.page.pc12+' % des caractères en vue à 12 px ou moins (10 % au plus), aucun sous 11 px'+(MESURE.page.sous11?' : '+MESURE.page.sous11ex.join(' · '):''));
  if(W===390)ok(MESURE.page.hauteur<=10000,'la page à 390 : '+MESURE.page.hauteur+' px (10 000 au plus)');
}
// (refonte, étape 3 : à 1 440, la page tient en 7 000 px, 16 blocs ouverts et 18 graphiques en vue au plus — le cahier vise
// 6 500 px à la fin de la refonte)
if(W===1440)ok(MESURE.page.hauteur<=7000&&MESURE.page.ouverts<=16&&MESURE.page.graphiques<=18,'la page à 1 440 : '+MESURE.page.hauteur+' px (7 000 au plus), '
  +MESURE.page.ouverts+' blocs ouverts (16 au plus), '+MESURE.page.graphiques+' graphiques en vue (18 au plus)');
// Au clavier et au toucher, la bulle d'un titre de bloc s'ouvre.
await p.evaluate(()=>{window.__ouvrir('carte');window.scrollTo(0,0)});await p.waitForTimeout(150);
const bt=await p.evaluate(async()=>{const t=document.querySelector('#st2-b-regu .st2-bl-h .st2-tt-t');if(!t)return {t:false};
  t.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,150));t.focus();await new Promise(r=>setTimeout(r,80));
  const tt=document.getElementById('st2-tt'), clav=tt.classList.contains('on')&&/écart-type/.test(tt.textContent);t.blur();
  const r=t.getBoundingClientRect();t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:r.left+5,clientY:r.top+5}));
  await new Promise(r=>setTimeout(r,80));const doigt=tt.classList.contains('on')&&/écart-type/.test(tt.textContent);
  return {t:true,clav,doigt}});
ok(bt.t&&bt.clav&&bt.doigt,'la bulle d’un titre de bloc (Ta régularité) s’ouvre au clavier (focus) et au toucher');
// (plus de minuterie au doigt : Échap la ferme)
await p.keyboard.press('Escape');await p.waitForTimeout(100);

// 8 ter. Les deux signes (refonte, étape 5 — cahier §4.4) : le souligné en pointillés (une définition derrière ce mot) et le ⓘ
// (une explication derrière ce titre), à l'arrivée (rangs fermés) ; le geste au doigt (plus de minuterie, toucher ailleurs ou
// défiler la ferme, toucher encore ouvre la fiche du dictionnaire), au clavier (focus, Entrée, Échap) et à la souris.
await p.evaluate(()=>{window.__fermer();window.scrollTo(0,0)});await p.waitForTimeout(150);
const s5sg=await p.evaluate(()=>window.__signes());
ok(!s5sg.termes.length&&s5sg.n>=12,'les soulignés à l’arrivée ('+s5sg.n+' en vue) : chaque terme du jargon en vue a sa définition, une fois par partie'+(s5sg.termes.length?' : '+s5sg.termes.slice(0,5).join(' | '):''));
ok(!s5sg.pq.length&&!s5sg.def.length&&s5sg.npq>=8,'le ⓘ de chaque bulle d’explication ('+s5sg.npq+', gris, 15 px), des soulignés bien formés, rien de focusable dans un bouton'+(s5sg.pq.length||s5sg.def.length?' : '+s5sg.pq.concat(s5sg.def).slice(0,5).join(' | '):''));
ok(!s5sg.tips.length,'aucune bulle de plus de 280 caractères'+(s5sg.tips.length?' : '+s5sg.tips.slice(0,3).join(' | '):''));
const s5kd=await p.evaluate(()=>{const v=document.getElementById('st2-verdict');
  const dt=[...v.querySelectorAll('dl.st2-ks4 dt')].map(x=>{const d=x.querySelector('.st2-def');if(!d)return '';const c=getComputedStyle(d);
    return c.textDecorationLine.includes('underline')&&c.textDecorationStyle==='dotted'&&c.textUnderlineOffset==='3px'?d.getAttribute('data-def'):''});
  const vt=v.querySelector('h2.st2-ve-v .st2-tt-t'), q=vt&&vt.querySelector(':scope>svg.st2-pq');
  return {dt,ve:!!q&&q.getAttribute('aria-hidden')==='true'&&getComputedStyle(q).color==='rgb(142, 142, 147)',min:!/setTimeout/.test(String(st2Brancher)),
    hors:typeof LX_HORS==='string'&&/\[data-def\]/.test(LX_HORS)}});
ok(s5kd.dt.length===4&&s5kd.dt.every(Boolean),'chaque chiffre clé du pupitre : son libellé souligné en pointillés (calculé : '+s5kd.dt.join(', ')+')');
ok(s5kd.ve,'le titre du verdict porte son ⓘ, dans le span qui porte sa bulle');
ok(s5kd.min,'plus aucune minuterie de bulle au doigt (st2Brancher n’a plus de setTimeout)');
ok(s5kd.hors,'le dictionnaire au survol ne souligne jamais un terme que les statistiques soulignent déjà (LX_HORS : [data-def])');
// Au doigt : la bulle reste ouverte (5,2 s), toucher encore le même terme ouvre sa fiche du dictionnaire (un espion) ;
// toucher ailleurs, hors de la page ou défiler la ferme.
const s5dg=await p.evaluate(async()=>{
  const pause=ms=>new Promise(r=>setTimeout(r,ms)), tt=document.getElementById('st2-tt'), on=()=>tt.classList.contains('on');
  const appels=[], vrai=window.dicoOuvrir;window.dicoOuvrir=id=>{appels.push(id)};
  const tape=el=>{const r=el.getBoundingClientRect(), x=r.left+Math.min(18,r.width/2), y=r.top+Math.min(10,r.height/2);
    el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:x,clientY:y}));
    el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}))};
  const k=document.querySelector('#st2-verdict .st2-kc-pf');k.scrollIntoView({block:'center'});await pause(300);
  tape(k);await pause(80);
  // (refonte, étape 7 — cahier §7.6) sa forme : au téléphone 14 px, min(320 px, écran − 32 px), au-dessus de l'élément (dessous s'il
  // n'y a pas la place), jamais sous la rangée collée
  const tr=tt.getBoundingClientRect(), kr=k.getBoundingClientRect();
  const geo={w:Math.round(tr.width),max:Math.min(320,innerWidth-32),fs:parseFloat(getComputedStyle(tt).fontSize),dessus:tr.bottom<=kr.top+2,dessous:tr.top>=kr.bottom-2,haut:tr.top>=st2DockBas()-1,g:tr.left,d:innerWidth-tr.right};
  const un={on:on(),def:/Tes gains divisés par tes pertes/.test(tt.textContent),touche:/Touche encore : sa fiche du dictionnaire/.test(tt.textContent),appels:appels.length,geo};
  await pause(5200);const reste=on();
  tape(k);await pause(80);const deux={appels:appels.slice(),ferme:!on()};
  tape(k);await pause(60);const r1=on();
  tape(document.querySelector('#st2-verdict .st2-s-lab')||document.getElementById('st2-verdict'));await pause(60);const ailleurs=!on();
  tape(k);await pause(60);const r2=on();
  (document.getElementById('sidebar')||document.body).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));await pause(60);const dehors=!on();
  tape(k);await pause(60);const r3=on();
  window.scrollBy(0,40);await pause(250);const defile=!on();
  // un terme autonome dans une réponse : un toucher, sa bulle ; un second, sa fiche
  const a=[...document.querySelectorAll('#st2-comptes .st2-def[role="button"]')].find(e=>ST2_DEF[e.getAttribute('data-def')].lx&&e.getClientRects().length);
  a.scrollIntoView({block:'center'});await pause(300);appels.length=0;
  tape(a);await pause(80);const a1={on:on(),def:tt.textContent.includes(ST2_DEF[a.getAttribute('data-def')].d.replace(/&amp;/g,'&')),appels:appels.length};
  tape(a);await pause(80);const a2=appels.slice();
  window.dicoOuvrir=vrai;
  return {un,reste,deux,r1,ailleurs,r2,dehors,r3,defile,a1,a2,aId:ST2_DEF[a.getAttribute('data-def')].lx}});
ok(s5dg.un.on&&s5dg.un.def&&s5dg.un.touche&&!s5dg.un.appels&&s5dg.reste,'au doigt : un toucher sur un chiffre clé ouvre sa bulle (sa définition, « Touche encore : sa fiche du dictionnaire »), encore ouverte après 5,2 s');
if(W<=640){const g=s5dg.un.geo;ok(g.w<=g.max+0.5&&g.fs===14&&(g.dessus||g.dessous)&&g.haut&&g.g>=15.5&&g.d>=15.5,'au téléphone, la bulle : '+g.fs+' px, '+g.w+' px de large (au plus '+g.max+'), '+(g.dessus?'au-dessus':'au-dessous')+' du chiffre, sous la rangée collée, à 16 px des bords')}
ok(s5dg.deux.appels.join()==='profit-factor'&&s5dg.deux.ferme,'toucher encore le même chiffre ouvre sa fiche du dictionnaire (dicoOuvrir(« profit-factor »)), la bulle se range');
ok(s5dg.r1&&s5dg.ailleurs&&s5dg.r2&&s5dg.dehors&&s5dg.r3&&s5dg.defile,'toucher ailleurs dans la page, hors de la page, ou défiler ferme la bulle '+JSON.stringify([s5dg.r1,s5dg.ailleurs,s5dg.r2,s5dg.dehors,s5dg.r3,s5dg.defile]));
ok(s5dg.a1.on&&s5dg.a1.def&&!s5dg.a1.appels&&s5dg.a2.join()===s5dg.aId,'un terme souligné dans une réponse : un toucher, sa définition ; un second, sa fiche (« '+s5dg.aId+' »)');
// Au clavier : le focus ouvre la bulle (« Entrée : sa fiche du dictionnaire »), Échap la ferme, Entrée ouvre la fiche ; Espace
// sur un terme autonome aussi.
await p.evaluate(()=>{const k=document.querySelector('#st2-verdict .st2-kc-pf');k.scrollIntoView({block:'center'});window.__appels=[];window.__dico=window.dicoOuvrir;window.dicoOuvrir=id=>window.__appels.push(id)});
await p.waitForTimeout(250);await p.keyboard.press('Shift');await p.evaluate(()=>document.querySelector('#st2-verdict .st2-kc-pf').focus());await p.waitForTimeout(120);
const s5kb1=await p.evaluate(()=>{const t=document.getElementById('st2-tt');return {on:t.classList.contains('on'),def:/Tes gains divisés par tes pertes/.test(t.textContent),entree:/Entrée : sa fiche du dictionnaire/.test(t.textContent)}});
await p.keyboard.press('Escape');await p.waitForTimeout(100);
const s5kb2=await p.evaluate(()=>!document.getElementById('st2-tt').classList.contains('on')&&document.activeElement===document.querySelector('#st2-verdict .st2-kc-pf'));
await p.keyboard.press('Enter');await p.waitForTimeout(120);
const s5kb3=await p.evaluate(()=>window.__appels.slice());
await p.evaluate(()=>{window.__appels.length=0;const a=[...document.querySelectorAll('#st2-comptes .st2-def[role="button"]')].find(e=>ST2_DEF[e.getAttribute('data-def')].lx&&e.getClientRects().length);a.scrollIntoView({block:'center'});a.focus();window.__aId=ST2_DEF[a.getAttribute('data-def')].lx});
await p.waitForTimeout(150);await p.keyboard.press(' ');await p.waitForTimeout(120);
const s5kb4=await p.evaluate(()=>({a:window.__appels.slice(),id:window.__aId}));
await p.evaluate(()=>{window.dicoOuvrir=window.__dico});
ok(s5kb1.on&&s5kb1.def&&s5kb1.entree&&s5kb2,'au clavier : le focus ouvre la bulle d’un chiffre clé (« Entrée : sa fiche du dictionnaire »), Échap la ferme');
ok(s5kb3.join()==='profit-factor'&&s5kb4.a.join()===s5kb4.id,'Entrée ouvre sa fiche (« profit-factor ») ; Espace sur un terme souligné, la sienne (« '+s5kb4.id+' »)');
// La vraie fiche : Entrée l'ouvre, Échap la ferme et rend le focus au chiffre.
await p.evaluate(()=>{const k=document.querySelector('#st2-verdict .st2-kc-pf');k.scrollIntoView({block:'center'});k.focus()});await p.waitForTimeout(150);
await p.keyboard.press('Enter');await p.waitForTimeout(500);
const s5fi=await p.evaluate(()=>({on:!!document.querySelector('#dc2-fiche.on'),t:(document.querySelector('#dc2-p-t')||{}).textContent||''}));
await p.keyboard.press('Escape');await p.waitForTimeout(400);
const s5fi2=await p.evaluate(()=>({ferme:!document.querySelector('#dc2-fiche.on'),focus:document.activeElement===document.querySelector('#st2-verdict .st2-kc-pf')}));
ok(s5fi.on&&/Profit factor/i.test(s5fi.t)&&s5fi2.ferme&&s5fi2.focus,'la fiche du dictionnaire s’ouvre (« '+s5fi.t+' »), Échap la ferme et rend le focus au chiffre');
await p.keyboard.press('Escape');
// À la souris : le survol ouvre la bulle (« Clic sur le mot »), un clic sur le mot souligné ouvre la fiche.
if(W>640){
  const ms=await p.evaluate(()=>{const d=document.querySelector('#st2-verdict .st2-kc-pf dt .st2-def');d.scrollIntoView({block:'center'});window.__appels=[];window.__dico=window.dicoOuvrir;window.dicoOuvrir=id=>window.__appels.push(id);return true});
  await p.waitForTimeout(250);
  const pd=await p.evaluate(()=>{const r=document.querySelector('#st2-verdict .st2-kc-pf dt .st2-def').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
  await p.mouse.move(pd.x,pd.y);await p.waitForTimeout(150);
  const m1=await p.evaluate(()=>{const t=document.getElementById('st2-tt');return {on:t.classList.contains('on'),clic:/Clic sur le mot : sa fiche du dictionnaire/.test(t.textContent),cur:getComputedStyle(document.querySelector('#st2-verdict .st2-kc-pf dt .st2-def')).cursor}});
  await p.mouse.click(pd.x,pd.y);await p.waitForTimeout(150);
  const m2=await p.evaluate(()=>{const a=window.__appels.slice();window.dicoOuvrir=window.__dico;return a});
  ok(m1.on&&m1.clic&&m1.cur==='help'&&m2.join()==='profit-factor','à la souris : le survol ouvre la bulle (« Clic sur le mot »), le curseur d’aide ; un clic sur le mot ouvre sa fiche');
  await p.mouse.move(2,H-2);
}

// 9. Le détail se déplie (souris et clavier), et se souvient.
await p.evaluate(()=>window.__ouvrir('edge'));await p.waitForTimeout(200);
await p.evaluate(()=>{const b=document.querySelector('[data-det="frais"]');window.scrollTo(0,b.getBoundingClientRect().top+scrollY-innerHeight/2)});await p.waitForTimeout(200);
await p.click('[data-det="frais"]');await p.waitForTimeout(150);
const d1=await p.evaluate(()=>{const b=document.querySelector('[data-det="frais"]'),z=document.getElementById('st2-d-frais');return {e:b.getAttribute('aria-expanded'),vis:!z.hidden&&z.getBoundingClientRect().height>20,t:b.textContent.trim(),m:JSON.parse(localStorage['jd-st2']).det.frais,
  txt:z.textContent}});
ok(d1.e==='true'&&d1.vis&&/Masquer/.test(d1.t)&&d1.m===1,'« Tes trades en chiffres » déplie le détail du bloc (aria-expanded, « Masquer le détail »), gardé');
ok(/Contrats par trade/.test(d1.txt)&&/Jours tradés/.test(d1.txt)&&/La moitié de tes trades finit entre /.test(d1.txt)&&/Tes 3 meilleurs trades font /.test(d1.txt)&&!/Clip moyen|Journées tradées/.test(d1.txt),
  'tes trades en chiffres : contrats par trade, la dispersion de tes trades et ce qui fait tes gains');
await p.evaluate(()=>{window.stEntree=0;renderStats()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('st2-d-frais').hidden),'un nouveau rendu garde le détail ouvert');
await p.evaluate(()=>document.querySelector('[data-det="frais"]').focus());await p.keyboard.press('Enter');await p.waitForTimeout(120);
ok(await p.evaluate(()=>document.getElementById('st2-d-frais').hidden&&document.querySelector('[data-det="frais"]').getAttribute('aria-expanded')==='false'&&!JSON.parse(localStorage['jd-st2']).det.frais),'au clavier, Entrée le replie');
// Du brut au net : le meilleur et le pire trade, en vue sous la chaîne.
ok(await p.evaluate(()=>{const D=window._st2D, l=[...document.querySelectorAll('#st2-b-frais dl.st2-fr-bp>div')].map(x=>({dt:x.querySelector('dt').textContent,dd:x.querySelector('dd').textContent.trim()}));
  return l.length===2&&l[0].dt==='Meilleur trade'&&l[0].dd===st2M(D.RT.best,true)&&l[1].dt==='Pire trade'&&l[1].dd===st2M(D.RT.pire,true)&&!!document.querySelector('#st2-b-frais .st2-fr-bp')&&!document.querySelector('#st2-b-frais .st2-fr-bp').closest('[hidden]')}),
  'du brut au net : le meilleur et le pire trade en vue, sous la chaîne');

// 10. Les liens : « Voir la preuve » de « À faire » et d'une erreur, la rubrique suivante.
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
const vp0=await p.evaluate(()=>{const b=document.querySelector('#st2-faire .st2-ct.faire .st2-ct-lien[data-aller]');if(!b)return null;b.click();return {rub:b.getAttribute('data-rub'),bloc:b.getAttribute('data-aller'),txt:b.textContent.trim()}});
await posee();
// (la place du bloc dans la mise en page, sans le glissement de son entrée : st2DocY)
const l1=vp0&&await p.evaluate(b=>{const s=document.getElementById(b);return {top:s?st2DocY(s)-scrollY:-1,bas:st2DockBas(),flash:!!s&&s.classList.contains('st2-flash'),
  ouv:!!s&&(!s.classList.contains('st2-repli')||s.classList.contains('ouv')&&!s.querySelector(':scope>.st2-rg-c').hidden)}},vp0.bloc);
ok(!!vp0&&vp0.txt==='Voir la preuve'&&l1.top>=l1.bas&&l1.top<=l1.bas+40&&l1.ouv&&(await navOn())===vp0.rub,'« Voir la preuve » de « À faire » ouvre son bloc et l’amène sous la barre'+(vp0?' ('+vp0.bloc+', '+Math.round(l1.top)+' / '+Math.round(l1.bas)+')':''));
// (refonte, étape 3) Celui d'une erreur, et celui d'une erreur lue dans une autre partie : le rang visé s'ouvre, puis s'allume.
const l2=await p.evaluate(async()=>{const L=[...document.querySelectorAll('#st2-b-liste .st2-ct-lien[data-rub]')], r=[];
  for(const b of [L.find(x=>x.getAttribute('data-rub')!=='erreurs'),L.find(x=>x.getAttribute('data-rub')==='erreurs')].filter(Boolean)){
    window.__fermer();const rub=b.getAttribute('data-rub'),bloc=b.getAttribute('data-aller');b.click();await new Promise(q=>setTimeout(q,200));
    const s=document.getElementById(bloc);r.push({rub,bloc,ok:!!s&&s.classList.contains('st2-flash')&&!!s.closest('#st2-'+rub)&&(!s.classList.contains('st2-repli')||s.classList.contains('ouv')&&!s.querySelector(':scope>.st2-rg-c').hidden)})}
  window.__fermer();return r});
await posee();
ok(l2.length>0&&l2.every(x=>x.ok),'« Voir la preuve » d’une erreur ouvre son bloc (un rang replié s’ouvre), y va et l’allume'+(l2.length?' ('+l2.map(x=>x.rub+' › '+x.bloc).join(', ')+')':''));
// (le retour en haut, puis le clic : dans la même tâche, Chromium garde le défilement instantané et perd le défilement doux)
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(150);
await allerPartie('carte');await posee();
const l3=await p.evaluate(()=>{const s=document.getElementById('st2-carte');return {top:s?st2DocY(s)-scrollY:-1,bas:st2DockBas()}});
ok(l3.top>=l3.bas&&l3.top<=l3.bas+40&&(await navOn())==='carte','« Carte des séances » du sommaire : la carte vient sous la barre ('+Math.round(l3.top)+' / '+Math.round(l3.bas)+')');

// 11. La période pilote tout ; la rubrique ouverte reste.
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(150);
ok((await perOn())==='30 jours','période par défaut : 30 jours');
// (refonte, étape 7 — cahier §7.2) Au téléphone, la période est une feuille : les cinq périodes et leurs dates, puis « Un mois… ».
if(MOB){
  await feuille('per');
  const fp=await p.evaluate(()=>{const f=document.getElementById('st2-fe'), l=f?[...f.querySelectorAll('[role=option]')]:[], b=document.querySelector('#st2 .st2-dk-per');
    return {lab:l.map(o=>o.querySelector('b').textContent).join(' · '),dates:l.slice(0,5).every(o=>/→|depuis le|toute ton histoire/.test((o.querySelector('em')||{}).textContent||'')),
      coche:l.filter(o=>o.getAttribute('aria-selected')==='true').map(o=>o.getAttribute('data-per')).join(),focus:document.activeElement&&document.activeElement.getAttribute('data-per'),
      exp:b.getAttribute('aria-expanded'),mois:!!f&&!!f.querySelector('[data-mois][aria-haspopup=dialog]'),cibles:l.every(o=>o.getBoundingClientRect().height>=40)}});
  ok(fp.lab==='30 jours · Ce mois · 3 mois · Cette année · Depuis le début · Un mois…'&&fp.dates&&fp.coche==='30j'&&fp.focus==='30j'&&fp.exp==='true'&&fp.mois&&fp.cibles,'au téléphone, la feuille des périodes : '+fp.lab+' (leurs dates, une coche sur « 30 jours »)');
  await cap('feuille_per');
  await p.keyboard.press('Escape');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>!document.getElementById('st2-fe')&&!!document.activeElement&&document.activeElement.classList.contains('st2-dk-per')),'Échap ferme la feuille des périodes et rend le focus à son bouton');
}
const cov30=await p.evaluate(()=>document.querySelector('#st2-verdict .st2-cov').textContent);
await choisirPer('mois');await p.waitForTimeout(1200);
// (le 1er du mois, « Ce mois » n'a encore aucune séance : la carte n'a pas de données, Ta semaine non plus — refonte, étape 10)
const pm=await p.evaluate(()=>{const D=window._st2D, C=st2CarteDonnees(D), L=C?C.L.filter(r=>r.n).map(r=>r.lundi):[], s=document.querySelector('#st2-semaine p.st2-lec');
  // (finition, 1er novembre 2026 : une période vide n'a qu'un état vide, au pupitre — Edge ne se dessine pas)
  const pv=!!D.periodeVide, ed=document.querySelector('#st2-edge p.st2-rep');
  return {cov:document.querySelector('#st2-verdict .st2-cov').textContent,sec:pv?!document.getElementById('st2-edge'):!!document.getElementById('st2-edge'),mot:(document.querySelector('#st2-verdict .st2-s-mot')||{}).textContent,
  rep:pv?'':ed.textContent,att:pv?'':window.__txt(st2RubVerdict(D,'edge').rep),
  sem:!L.length?!s:!!s&&window.__vis(s).trim()==='Semaine du '+st2JourCourt(L[L.length-1])&&rapSem===st2SemDec(L[L.length-1])}});
ok(pm.cov!==cov30&&pm.sec&&nb(pm.rep)===nb(pm.att),'« Ce mois » : la couverture change, les rubriques se relisent ('+pm.mot+')');
ok(pm.sem,'« Ce mois » : Ta semaine suit la période (sa dernière semaine qui a une séance)');
await choisirPer('tout');await p.waitForTimeout(1500);
const tt=await p.evaluate(()=>{const b=document.querySelector('#st2-verdict .st2-net');const Sc=statsCalc();const auj=todayISO();
  return {v:+b.dataset.v,s:Object.keys(Sc.parJour).filter(k=>k<=auj).reduce((a,k)=>a+Sc.parJour[k].net,0),per:JSON.parse(localStorage['jd-st2']).per,
    mot:(document.querySelector('#st2-verdict .st2-s-mot')||{}).textContent,dl:(document.querySelector('#st2-verdict .st2-ks4 .st2-dl')||{}).textContent||''}});
ok(Math.abs(tt.v-tt.s)<0.01&&tt.per==='tout'&&tt.mot==='Tout','Depuis le début : net '+tt.v.toFixed(2)+' = Σ parJour, mot « Tout »');
ok(/30 derniers jours/.test(tt.dl),'Depuis le début : chaque chiffre clé se compare sur tes 30 derniers jours ('+tt.dl.trim()+')');
await choisirPer('30j');await p.waitForTimeout(1200);
ok(await p.evaluate(c=>document.querySelector('#st2-verdict .st2-cov').textContent===c,cov30),'retour à « 30 jours »');
// L'Empire lit toute l'histoire.
// (une séance swing n'est pas une séance de scalping : statsCalc la laisse de côté en Scalping)
const emp=await p.evaluate(()=>{const d=getUserData();let n=0;Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>((a[ph]&&a[ph].days)||[]).forEach(j=>{if(j.sw&&typeof j.sw==='object')return;if(j.date||(parseFloat(j.pl)||0)!==0||(j.status||'')!=='')n++})));
  return {a:statsCalc().seances,n,p:st2Donnees(getUserData()).S.seances}});
ok(emp.a===emp.n&&emp.p<emp.a,'statsCalc() sans argument : toute l’histoire ('+emp.a+' séances, '+emp.p+' sur 30 jours)');

// 12. « Un mois »
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
await ouvrirMois();await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!document.querySelector('.st2-pop[role=dialog].jd-cf-pop')),'« Un mois » ouvre la fenêtre maison'+(MOB?' (au téléphone, depuis la feuille des périodes, en feuille au bas de l’écran)':''));
ok(await p.evaluate(()=>{const l=[...document.querySelectorAll('.st2-pop .st2-mo')];const dispo=new Set(statsMoisDispos());return l.some(b=>b.disabled)&&l.every(b=>b.disabled===!(dispo.has(b.dataset.k)&&b.dataset.k<=todayISO().slice(0,7)))}),'les mois sans données sont désactivés');
await cap('mois');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok(await p.evaluate(c=>!document.querySelector('.st2-pop')&&document.activeElement&&document.activeElement.classList.contains(c),BTN_MOIS),'Échap ferme et rend le focus au bouton'+(MOB?' de la période':''));
await ouvrirMois();await p.waitForTimeout(200);
const moisK=await p.evaluate(()=>{const b=[...document.querySelectorAll('.st2-pop .st2-mo:not([disabled])')].find(x=>x.dataset.k<todayISO().slice(0,7));b.click();return b.dataset.k});
await p.waitForTimeout(800);
const pmo={t:await perOn(),per:await p.evaluate(()=>JSON.parse(localStorage['jd-st2']).per)};
ok(pmo.per===moisK&&/^[a-zéû]+\.? \d{4}$/.test(pmo.t),'mois choisi : pilule « '+pmo.t+' », per '+pmo.per);
await choisirPer('30j');await p.waitForTimeout(1500);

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
  await p.evaluate(()=>document.querySelector('#st2-edge .st2-eqm-p').scrollIntoView({block:'center'}));await p.waitForTimeout(250);
  const bj=await p.evaluate(()=>{const z=document.querySelector('#st2-edge .st2-eqm-p').getBoundingClientRect();return {x:z.left+z.width/2,y:z.top+z.height/2}});
  await p.mouse.move(bj.x,bj.y);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>{const t=document.querySelector('.a2-tt.on');return !!t&&/Trades gagnants/.test(t.textContent)&&/apportent/.test(t.textContent)}),'bulle d’un produit de l’équation (les trades gagnants, ce qu’ils apportent)');
  await p.mouse.move(2,H-2);
}
// Au clavier : Tab jusqu'au second produit de l'équation (la page défile pour le montrer) ; sa bulle s'ouvre et le suit.
await p.evaluate(()=>{window.__ouvrir('edge');window.scrollTo(0,0);document.querySelector('#st2-b-equation .st2-eqm-p.g').focus({preventScroll:true})});
await p.keyboard.press('Tab');await p.waitForTimeout(400);
const bk=await p.evaluate(()=>{const a=document.activeElement, t=document.querySelector('#st2-tt.on');if(!a||!t)return {a:a&&a.className,t:!!t};
  const r=a.getBoundingClientRect(), q=t.getBoundingClientRect();
  return {ja:a.classList.contains('st2-eqm-p')&&a.classList.contains('p'),txt:/Trades perdants/.test(t.textContent),pres:q.top>=r.bottom-2&&q.top<=r.bottom+14||q.bottom<=r.top+2&&q.bottom>=r.top-14,dedans:q.top>=0&&q.bottom<=innerHeight&&r.top>=0&&r.bottom<=innerHeight}});
ok(bk.ja&&bk.txt&&bk.pres&&bk.dedans,'au clavier, Tab jusqu’au second produit de l’équation : sa bulle s’ouvre et le suit quand la page défile'+(bk.ja?'':' '+JSON.stringify(bk)));
// (les cases de la carte des séances : une grille, une seule case dans l'ordre des tabulations, les flèches pour les autres)
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2 [data-st]')].every(e=>(e.tabIndex>=0||!!e.closest('[role=grid]'))&&!e.hasAttribute('data-tip'))&&document.querySelectorAll('#st2-tt').length===1),'tout élément à bulle est focusable, une seule bulle #st2-tt');

// 15. Ta semaine (refonte, étape 2) : par défaut la dernière semaine de la période qui a une séance — rapSem la pose,
// « Partager » publie la semaine montrée ; ‹ › parcourent les semaines de la période qui ont une séance ; le total d'une
// semaine, dans la carte (un bouton, dans la navigation de la grille au clavier), la montre aussi ; seule la bande se redessine.
await p.evaluate(()=>window.__ouvrir('carte'));await p.waitForTimeout(150);
const sm=await p.evaluate(()=>{const D=window._st2D, L=st2CarteDonnees(D).L.filter(r=>r.n).map(r=>r.lundi), der=L[L.length-1], on=document.querySelector('#st2-carte .st2-hr.on');
  return {L,der,lec:window.__vis(document.querySelector('#st2-semaine p.st2-lec')).trim(),att:'Semaine du '+st2JourCourt(der),rapSem,dec:st2SemDec(der),
    suiv:document.querySelector('#st2-semaine [aria-label="Semaine suivante"]').disabled,part:!!document.querySelector('#st2-semaine button.st2-part[onclick="rapPartager()"]'),
    on:on?on.getAttribute('data-sem-r'):'',rap:rapCalc(getUserData(),rapSem).de===der,barres:!document.querySelector('#st2-semaine .st2-se-gr,#st2-semaine .st2-dg')}});
ok(sm.lec===sm.att&&sm.rapSem===sm.dec&&sm.rap&&sm.suiv&&sm.on===sm.der&&sm.barres,'Ta semaine : la dernière semaine de la période qui a une séance (« '+sm.lec+' »), rapSem la pose (« Partager » publie cette semaine), sa ligne éclairée dans la carte, plus de barres jour par jour');
ok(sm.part,'« Partager » : une capsule de verre');
const s0=await p.evaluate(()=>{document.getElementById('st2-b-regu').dataset.x='1';return document.querySelector('#st2-semaine p.st2-lec').textContent});
await p.evaluate(()=>document.querySelector('#st2-semaine [aria-label="Semaine précédente"]').scrollIntoView({block:'center'}));
await p.click('#st2-semaine [aria-label="Semaine précédente"]');await p.waitForTimeout(250);
const s1=await p.evaluate(L=>({h:document.querySelector('#st2-semaine p.st2-lec').textContent,x:document.getElementById('st2-b-regu').dataset.x,f:document.activeElement&&document.activeElement.getAttribute('aria-label'),
  r:rapSem===st2SemDec(L[L.length-2]),on:document.querySelector('#st2-carte .st2-hr.on').getAttribute('data-sem-r')===L[L.length-2]}),sm.L);
ok(s1.h!==s0&&s1.x==='1'&&s1.f==='Semaine précédente'&&s1.r&&s1.on,'semaine précédente (de la période, avec une séance) : seule la bande change, sa ligne s’éclaire dans la carte, rapSem suit, le focus reste sur la flèche');
const s2=await p.evaluate(L=>{const b=document.querySelector('#st2-carte button.st2-hsem[data-sem="'+L[0]+'"]');b.click();
  return {lec:window.__vis(document.querySelector('#st2-semaine p.st2-lec')).trim(),att:'Semaine du '+st2JourCourt(L[0]),r:rapSem===st2SemDec(L[0]),pr:b.getAttribute('aria-pressed'),
    prec:document.querySelector('#st2-semaine [aria-label="Semaine précédente"]').disabled,uns:document.querySelectorAll('#st2-carte button.st2-hsem[aria-pressed="true"]').length}},sm.L);
ok(s2.lec===s2.att&&s2.r&&s2.pr==='true'&&s2.uns===1&&s2.prec,'le total d’une semaine, dans la carte, la montre dans « Ta semaine » (la première de la période : « Semaine précédente » éteinte)');
// Au clavier, le total d'une semaine est une case de la grille : → depuis le dernier jour d'une ligne.
const s3=await p.evaluate(()=>{const r=document.querySelector('#st2-carte .st2-hr[data-sem-r]'), c=[...r.querySelectorAll('button.st2-hc[data-cs]')].pop();c.focus();
  c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));const a=document.activeElement;return !!a&&a.classList.contains('st2-hsem')&&a.getAttribute('data-sem')===r.getAttribute('data-sem-r')});
ok(s3,'au clavier, → du dernier jour d’une ligne mène à son total de semaine');
await p.evaluate(L=>st2SemChoisir(L[L.length-1]),sm.L);await p.waitForTimeout(150);
ok(await p.evaluate(d=>rapSem===d&&document.querySelector('#st2-semaine [aria-label="Semaine suivante"]').disabled,sm.dec),'retour à la dernière semaine de la période');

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
await p.evaluate(l=>{const R=getUserData().risk;if(l&&Array.isArray(R.regles))R.regles=R.regles.filter(x=>x.label!==l);window.stEntree=0;renderStats();window.__ouvrir('erreurs')},lab);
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
if(!MOB){
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('.st2-barre [data-per="30j"]').focus()});
await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const a=document.activeElement;return !!a&&a.getAttribute('data-per')==='30j'&&a.closest('#st2')}),'le focus reste sur la pilule de période après le rendu');
await p.evaluate(()=>{document.querySelector('#st2 .st2-nav [data-nav="quand"]').focus({preventScroll:true});window.stEntree=0;renderStats()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const a=document.activeElement;return !!a&&a.getAttribute('data-nav')==='quand'}),'le focus reste sur le bouton du sommaire après un nouveau rendu');
}else{
// (au téléphone, les deux boutons de la rangée collée : refonte, étape 7)
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('#st2 .st2-dk-per').focus({preventScroll:true});window.stEntree=2;renderStats()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const a=document.activeElement;return !!a&&a.classList.contains('st2-dk-per')&&a.closest('#st2')}),'le focus reste sur le bouton de la période après le rendu');
await p.evaluate(()=>{document.querySelector('#st2 .st2-dk-somm').focus({preventScroll:true});window.stEntree=0;renderStats()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>{const a=document.activeElement;return !!a&&a.classList.contains('st2-dk-somm')}),'le focus reste sur le bouton du sommaire après un nouveau rendu');
}

// 19. « Un mois » et le panneau du jour du calendrier ne suivent pas dans une autre vue.
await ouvrirMois();await p.waitForTimeout(200);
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
if(!MOB){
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
  if(W>640&&y===700){const hd=await p.evaluate(()=>document.querySelector('#st2 .st2-dock').offsetHeight);ok(hd<=104,'la barre collée, deux rangées : '+hd+' px (104 au plus)')}
  await p.screenshot({path:S+'shots/stats2_colle_'+y+'_'+W+'.png',clip:{x:0,y:0,width:W,height:W>640?280:260}});
}
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.getElementById('st2').classList.contains('st2-colle')),'en haut de page, la barre n’est pas collée (pas de voile)');
}else{
// (refonte, étape 7 — cahier §7.1) Au téléphone, une seule rangée collée de 56 px au plus, qui s'efface quand on lit vers le bas et
// revient dès qu'on remonte (sous la bande, son voile opaque) ; en mouvement réduit, elle reste en place.
const dkEtat=()=>p.evaluate(()=>{const h=document.getElementById('st2'),d=h.querySelector('.st2-dock'),b=h.querySelector('.st2-barre'),t=document.querySelector('.v2-tick');
  const dr=d.getBoundingClientRect(),br=b.getBoundingClientRect(),tb=t?t.getBoundingClientRect().bottom:(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h'))||64);
  const c=getComputedStyle(d,'::before'),px=x=>parseFloat(x)||0,vt=dr.top+px(c.top),vb=dr.bottom-px(c.bottom),vl=dr.left+px(c.left),vr=dr.right-px(c.right);
  const fond=c.backgroundImage.match(/rgba?\([^)]*\)/);const a=fond?(fond[0].split(',')[3]?parseFloat(fond[0].split(',')[3]):1):0;
  return {h:d.offsetHeight,cache:d.classList.contains('st2-cache'),op:+getComputedStyle(d).opacity,bas:dr.bottom,dTop:dr.top,tBas:tb,colle:h.classList.contains('st2-colle'),vop:+c.opacity,a,
    couvre:vt<=1&&vb>=br.bottom+8&&vl<=br.left-8&&vr>=br.right-8,somm:!!d.querySelector('.st2-dk-somm'),per:!!d.querySelector('.st2-dk-per'),dkb:st2DockBas()}});
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(400);
const dk0=await dkEtat();
ok(dk0.h<=56&&dk0.somm&&dk0.per,'la rangée collée : '+dk0.h+' px (56 au plus), la partie lue et la période');
await p.evaluate(()=>window.scrollTo(0,600));await p.waitForTimeout(600);
const dk1=await dkEtat();
ok(dk1.cache&&dk1.bas<=dk1.tBas+1&&dk1.op<0.05&&Math.abs(dk1.dkb-dk1.tBas)<1.5,'après 600 px vers le bas, elle s’efface : hors de vue sous la bande (son bas à '+Math.round(dk1.bas)+' px, la bande à '+Math.round(dk1.tBas)+') ; st2DockBas ne la compte plus');
await p.screenshot({path:S+'shots/stats2_colle_cache_'+W+'.png',clip:{x:0,y:0,width:W,height:260}});
await p.evaluate(()=>window.scrollTo(0,550));await p.waitForTimeout(600);
const dk2=await dkEtat();
ok(!dk2.cache&&dk2.op===1&&dk2.colle&&Math.abs(dk2.dTop-dk2.tBas)<1.5&&dk2.vop===1&&dk2.a>=0.99&&dk2.couvre,'50 px vers le haut la ramènent : collée sous la bande, son voile opaque');
await p.screenshot({path:S+'shots/stats2_colle_550_'+W+'.png',clip:{x:0,y:0,width:W,height:260}});
// depuis la rangée effacée, aller à une partie (« Voir la preuve », le coach…) la fait revenir et pose la partie dessous
await p.evaluate(()=>window.scrollTo(0,3000));await p.waitForTimeout(600);
const dk3=await dkEtat();
await p.evaluate(()=>st2Aller('st2-quand'));await posee();
const dk4=await dkEtat(), q4=await p.evaluate(()=>st2DocY(document.getElementById('st2-quand'))-scrollY);
ok(dk3.cache&&!dk4.cache&&dk4.op===1&&q4>=dk4.bas+6&&q4<=dk4.bas+40,'st2Aller depuis la rangée effacée : elle revient, la partie se pose dessous ('+Math.round(q4)+' px, rangée jusqu’à '+Math.round(dk4.bas)+' px)');
// en mouvement réduit, elle reste en place
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');window.scrollTo(0,0)});await p.waitForTimeout(300);
await p.evaluate(()=>window.scrollTo(0,1200));await p.waitForTimeout(400);
const dk5=await dkEtat();
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));
ok(!dk5.cache&&dk5.op===1&&Math.abs(dk5.dTop-dk5.tBas)<1.5,'en mouvement réduit, la rangée collée reste en place');
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.getElementById('st2').classList.contains('st2-colle')),'en haut de page, la barre n’est pas collée (pas de voile)');
}
// Un bouton du sommaire touché depuis le haut de la page amène la rubrique sous la barre.
await allerPartie('quand');await posee();
const anc=await p.evaluate(()=>{const s=document.getElementById('st2-quand'),b=document.querySelector('.st2-barre').getBoundingClientRect();return {s:st2DocY(s)-scrollY,b:b.bottom}});
ok(anc.s>=anc.b+6&&anc.s<=anc.b+40,'le sommaire amène sa rubrique juste sous la barre ('+Math.round(anc.s)+' px, barre jusqu’à '+Math.round(anc.b)+' px)');

// 23. Partie par partie, détails ouverts : rien ne déborde, cibles de 40 px au doigt, la palette, le style Apple.
for(const id of ['carte'].concat(RUBS)){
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
    for(const id of ['carte','comptes','edge','quand','erreurs']){
      st2Onglet(id);await new Promise(r=>setTimeout(r,20));
      const h=document.getElementById('st2');
      const txt=h.innerText+' '+ST2_TIPS.join(' ').replace(/<[^>]+>/g,' ');
      const faute=(txt.match(/(?:\bà les |sur depuis|dans depuis|de depuis|Dès le début|\b1 (?:trade|journée) font|[0-9] -[0-9]|-\$|NaN|undefined|Infinity|\bnull\b|\[object|[a-zé]\.\.(?!\.))/g)||[]);
      const coupes=[...h.querySelectorAll('*')].filter(e=>{if(e.closest('.st2-nav,.a2-rail,[data-st2-rail],svg'))return false;const c=getComputedStyle(e);if(!e.clientWidth)return false;
        return (c.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)||(c.webkitLineClamp!=='none'&&c.webkitLineClamp&&e.scrollHeight>e.clientHeight+2)}).map(e=>e.textContent.trim().slice(0,40));
      out.push({per,id,faute:[...new Set(faute)],coupes,interdit:[...new Set(txt.match(/c’est la revanche qui coûte|ta meilleure taille|Garde ta recette|Ta fuite n°1/gi)||[])]});
    }
    // Le pupitre se lit : le net et la phrase tiennent dans leur colonne, la courbe ne passe pas dessous.
    let pire=0;const h=document.getElementById('st2'),g=h.querySelector('#st2-verdict .st2-s-g'),dr=h.querySelector('#st2-verdict .st2-s-d');
    if(g&&dr){const G=g.getBoundingClientRect(),R=dr.getBoundingClientRect();
      g.querySelectorAll('.st2-net,h2,.st2-s-cmp,.st2-ve-p').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)pire=Math.max(pire,r.right-G.right-1,G.left-r.left-1)});
      const ix=Math.min(G.right,R.right)-Math.max(G.left,R.left),iy=Math.min(G.bottom,R.bottom)-Math.max(G.top,R.top);if(ix>1&&iy>1)pire=Math.max(pire,Math.min(ix,iy))}
    out.push({per,id:'pupitre',faute:[],coupes:[],pire:Math.round(pire*10)/10,mot:(h.querySelector('#st2-verdict .st2-s-mot')||{}).textContent});
  }
  st2Per('30j');st2Onglet('carte');return out;
});
await p.waitForTimeout(1500);
const fautes=lisible.filter(o=>o.faute.length), coupes=lisible.filter(o=>o.coupes.length), pup=lisible.filter(o=>o.id==='pupitre');
ok(!fautes.length,'le français, sur '+lisible.length/6+' périodes × 5 parties'+(fautes.length?' : '+fautes.slice(0,4).map(o=>o.per+'/'+o.id+' '+o.faute.slice(0,3).join(' | ')).join(' ; '):''));
ok(!lisible.some(o=>o.interdit&&o.interdit.length),'à chaque période, aucune phrase interdite (« c’est la revanche qui coûte », « ta meilleure taille », « Garde ta recette », « Ta fuite n°1 »)'+(lisible.some(o=>o.interdit&&o.interdit.length)?' : '+lisible.filter(o=>o.interdit&&o.interdit.length).slice(0,3).map(o=>o.per+'/'+o.id+' '+o.interdit.join(' | ')).join(' ; '):''));
ok(!coupes.length,'aucun texte coupé'+(coupes.length?' : '+coupes.slice(0,4).map(o=>o.per+'/'+o.id+' '+o.coupes.slice(0,3).join(' | ')).join(' ; '):''));
ok(pup.every(o=>o.pire<=0),'le pupitre se lit à chaque période (rien sous la courbe)'+(pup.some(o=>o.pire>0)?' : '+pup.filter(o=>o.pire>0).map(o=>o.per+' '+o.pire).join(', '):''));
ok(pup.every(o=>o.mot&&(o.per==='30j'?o.mot==='30 jours':o.per==='3m'?o.mot==='3 mois':o.per==='tout'?o.mot==='Tout':o.per==='an'?/^\d{4}$/.test(o.mot):/^[A-ZÉÛ][a-zéû]+( \d{4})?$/.test(o.mot))),'le mot géant suit la période : '+pup.map(o=>o.per+' → '+o.mot).join(' · '));

// 25. Les performances : toute la page (l'essentiel, la carte et les cinq rubriques) se dessine vite.
// (le meilleur de trois rendus ; une machine chargée par d'autres tests a droit à deux reprises, deux secondes plus tard)
// (refonte, étape 7 : sans élément focalisé — rendre le focus après un rendu, st2FocusRendre, force la mise en page du navigateur, 250 à
// 400 ms dans Chromium sans écran à toutes les largeurs ; elle n'est pas le rendu de la page, et au téléphone le focus reste sur la
// rangée collée après « Un mois »)
await p.evaluate(()=>{const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur()});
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

// 25 bis. Les mots et les couleurs (refonte, étape 4 — cahier §4 et §8) : le vocabulaire fixe en vue, une étiquette sous
// chaque chiffre clé, la règle unique des écarts ; la question de chaque partie.
await p.evaluate(()=>{st2Per('30j')});await p.waitForTimeout(300);
await motsCouleurs('30 jours');
await p.evaluate(()=>{st2Per('tout')});await p.waitForTimeout(300);
await motsCouleurs('depuis le début');
await p.evaluate(()=>{st2Per('30j')});await p.waitForTimeout(300);
const QS={verdict:'Où j’en suis ?',faire:'Le mot du coach : que faire à ma prochaine séance ?',carte:'Comment se passent mes jours ?',comptes:'Où en sont mes comptes ?',
  argent:'Qu’est-ce qui arrive vraiment dans ma poche ?',edge:'Ma façon de trader gagne-t-elle ?',quand:'Quand je gagne, quand je perds ?',erreurs:'Quelles erreurs me coûtent ?'};
const qs=await p.evaluate(Q=>{const r={};Object.keys(Q).forEach(id=>{const s=document.getElementById('st2-'+id);
    r[id]=!!s&&[...s.querySelectorAll('h2,h3,p,span,div,em')].some(e=>e.textContent.replace(/\s+/g,' ').trim()===Q[id])});
  r.rubs=ST2_RUBS.map(x=>x.q).join('|');r.nom=(document.getElementById('st2-verdict').getAttribute('aria-labelledby')||'');return r},QS);
ok(Object.keys(QS).every(id=>qs[id])&&qs.rubs===['comptes','argent','edge','quand','erreurs'].map(id=>QS[id]).join('|')&&qs.nom==='st2-verdict-q st2-verdict-t',
  'la question de chaque partie (cahier §2.0) : '+Object.keys(QS).filter(id=>qs[id]).length+' sur '+Object.keys(QS).length+(Object.keys(QS).every(id=>qs[id])?'':' — manquent : '+Object.keys(QS).filter(id=>!qs[id]).join(', ')));
// Le texte partagé de « Ta semaine » (rapPartager) : les mots de la page — jours tradés, meilleur jour, meilleur quart d'heure.
const rp=await p.evaluate(async()=>{const o={ps:window.socProfil,cf:window.jdConfirmer};let txt='';
  window.socProfil=()=>({pseudo:'test'});window.jdConfirmer=async x=>{txt=x.texte;return false};
  try{await rapPartager()}catch(e){txt='ERREUR '+e.message}
  window.socProfil=o.ps;window.jdConfirmer=o.cf;return txt.replace(/\s+/g,' ')});
ok(/^📊 Ma semaine du .+ P&L : [−+-]?\$[\d,.]+ sur \d+ jours? tradés? \(/.test(rp)&&!/séance|Tranche|gagnés/.test(rp)&&(!/pire :/.test(rp)||/Meilleur jour : /.test(rp)),'le texte partagé : « P&L : … sur N jours tradés », « Meilleur jour », « Meilleur quart d’heure » ('+rp.slice(0,90)+'…)');

// 26. Les états vides et les petits échantillons.
const sauve=await p.evaluate(()=>JSON.stringify(getUserData()));
await p.evaluate(()=>{localStorage.setItem('jd-st2',JSON.stringify({per:'2020-01'}));ST2.per='2020-01';renderStats()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const v=document.querySelector('#st2-verdict');return /Rien (sur|en|dans) /.test(v.textContent)&&v.querySelectorAll('.a2-vide button').length===2&&!document.getElementById('st2-faire')
  &&!document.getElementById('st2-carte')&&!document.getElementById('st2-edge')&&!document.getElementById('st2-quand')&&!document.getElementById('st2-erreurs')&&!document.getElementById('st2-semaine')
  &&!document.querySelector('#st2 [data-nav="carte"],#st2 [data-nav="edge"]')&&!document.querySelector('#st2-verdict .st2-poche')}),'période vide : « Rien en… », deux périodes à proposer, pas de coach ; un seul état vide, au pupitre (ni carte, ni Edge, ni Horaires, ni Erreurs, ni leur place au sommaire)');
await p.evaluate(()=>st2Onglet('comptes'));
ok(await p.evaluate(()=>!!document.querySelector('#st2-comptes .st2-vide-r button[data-per="tout"]')),'période vide, rubrique Comptes : « Depuis le début » proposé');
await cap('vide_periode');
await p.evaluate(()=>{ST2.per='30j';st2Garder()});
// Sans relevés : l'essentiel et l'edge se lisent par journée ; les trades « n'ont pas encore parlé ».
await p.evaluate(()=>{const d=getUserData();Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>{if(a[ph]&&a[ph].tv)a[ph].tv.trades=[]}));window._st2T=null;renderStats()});await p.waitForTimeout(200);
const st=await p.evaluate(()=>{const lab=[...document.querySelectorAll('#st2-verdict .st2-ks4 dt')].map(e=>e.textContent.trim());st2Onglet('edge');
  const e=document.getElementById('st2-edge').textContent;st2Onglet('quand');const q=document.getElementById('st2-quand').textContent;st2Onglet('erreurs');const r=document.getElementById('st2-erreurs');
  return {lab,e,q,r:r.textContent,dll:!!document.querySelector('#st2-comptes #st2-b-dll'),nb:!!r.querySelector('#st2-b-nb')}});
ok(st.lab[0]==='Un jour en moyenne'&&st.lab[2]==='Jours verts','sans relevés : l’essentiel se lit par jour ('+st.lab.join(' · ')+')');
// (finition, 1er novembre 2026) Le bloc des relevés manquants une seule fois, dans Edge ; Horaires et Erreurs le disent dans leur
// ligne grise (« aucun trade relevé »).
ok(/Tes trades n’ont pas encore parlé/.test(st.e)&&/aucun trade relevé/.test(st.q)&&!/Tes trades n’ont pas encore parlé/.test(st.q)&&/aucun trade relevé/.test(st.r)&&!/Tes trades n’ont pas encore parlé/.test(st.r)&&st.dll&&!st.nb,
  'sans relevés : Edge dit ce que les relevés allumeraient (une seule fois), Horaires et Erreurs le disent dans leur ligne grise (« aucun trade relevé ») ; la perte max du jour (dans Tes comptes) se lit quand même');
// Sans relevé, la carte ne garde que le meilleur et le pire jour (le pupitre lit déjà les jours : jamais deux fois le même chiffre).
ok(await p.evaluate(()=>[...document.querySelectorAll('#st2-carte .st2-rub-ks dt')].map(e=>e.textContent.trim()).join('|')==='Meilleur jour|Pire jour'),'sans relevés : la carte garde « Meilleur jour » et « Pire jour »');
await cap('sans_trades','#st2-erreurs');
await motsCouleurs('sans relevés');
// Un petit échantillon : 6 trades sur 2 journées.
await p.evaluate(s=>{userDataCache=JSON.parse(s);window._st2T=null},sauve);
await p.evaluate(()=>{const d=getUserData(), j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  Object.keys(d.accounts).forEach(k=>delete d.accounts[k]);d.liens=[];
  const tr=[[1,'08:40:00',1,6],[1,'08:55:00',1,-4],[1,'09:10:00',2,5],[2,'08:35:00',1,-6],[2,'08:50:00',1,4],[2,'09:20:00',1,3]].map((x,i)=>({id:'P'+i,sym:'MNQZ6',qty:x[2],sens:'L',ent:21000,sor:21000+x[3],brut:x[3]*2*x[2],date:j(x[0]),t0:x[1],t1:x[1].replace(/:00$/,':40'),sec:40}));
  const jr={};tr.forEach(t=>{jr[t.date]=(jr[t.date]||0)+t.brut-1.3*t.qty});
  d.accounts['P-1']={propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',createdAt:j(10),dailyLoss:500,
    challenge:{target:3000,days:Object.keys(jr).sort().map(dt=>Object.assign(emptyDay(),{date:dt,pl:Math.round(jr[dt]*100)/100,status:'validated',validated:true})),tv:{frais:1.3,trades:tr,fraisJour:{}}},funded:{target:250,days:[]}};
  window._st2T=null;renderStats()});await p.waitForTimeout(250);
const pe=await p.evaluate(()=>{const v=document.getElementById('st2-verdict');const lec=[...v.querySelectorAll('.st2-ks4 .st2-k-l')].map(e=>e.textContent);
  // (le libellé de la partie au sommaire : au téléphone, dans sa feuille — refonte, étape 7)
  const labE=(()=>{const t=document.querySelector('#st2 .st2-nav [data-nav="edge"]');if(t)return t.getAttribute('aria-label');
    document.querySelector('#st2 .st2-dk-somm').click();const o=document.querySelector('#st2-fe [data-nav="edge"]'), l=o?o.getAttribute('aria-label'):'';st2FeuilleFermer(true);return l})();
  const regu=(document.getElementById('st2-b-regu')?'présente':'')+((document.querySelector('#st2-carte .st2-vides>p')||{}).textContent||'');
  st2Onglet('erreurs');const rep=document.querySelector('#st2-erreurs p.st2-rep').textContent;st2Onglet('edge');const eq=document.querySelector('#st2-b-equation p.st2-lec').textContent;
  return {lec,lab:labE,regu,rep,eq,faire:document.querySelector('#st2-faire .st2-ct.faire').textContent,ech:!!document.querySelector('#st2-b-equation .st2-ech'),
    pg:!!document.querySelector('#st2-faire .st2-ct.faire .ap-pg'),or:document.querySelectorAll('#st2-faire .st2-or').length,
    vert:!!v.querySelector('.st2-ks4 .st2-k-l :is(.st2-up,.st2-dn)'),ton:document.getElementById('st2-edge').classList.contains('t-vide')}});
ok(/^Trop peu de trades pour conclure \(6\)/.test(pe.lec[0])&&/sur 6 trades : à confirmer\.$/.test(pe.lec[1])&&/sur 6 trades : à confirmer\.$/.test(pe.lec[2])&&!pe.vert,'6 trades : l’essentiel ne conclut pas (« '+pe.lec[0]+' », « '+pe.lec[1]+' »), aucune lecture en couleur');
ok(/trop tôt pour juger/.test(pe.lab)&&/^(Pour ne plus perdre|Ta marge|Tu gagnes avec|Pile ce qu’il te faut|Aucun trade)/.test(pe.eq.trim())&&pe.ech&&pe.ton,'le sommaire, Edge : « '+pe.lab+' », la rubrique au ton neutre, l’équation « à confirmer » (elle dit ce qui s’est passé : « '+pe.eq.trim()+' »)');
ok(/^Pas encore de lecture : ta régularité \(2 jours tradés, il en faut 5\)\.$/.test(pe.regu.replace(/\s+/g,' ')),'2 jours tradés : la régularité ne se dessine pas, la ligne grise de la carte la nomme (« '+pe.regu.replace(/\s+/g,' ')+' »)');
ok(/Tes erreurs se liront à 30 trades \(6 pour l’instant\)/.test(pe.rep)&&/Tes habitudes se liront à 30 trades/.test(pe.faire)&&/6 sur 30/.test(pe.faire)&&!/Garde ta recette/.test(pe.faire)&&pe.pg&&!pe.or,'sous 30 trades : « Tes erreurs se liront à 30 trades », « Tes habitudes se liront à 30 trades » et sa piste « 6 sur 30 », sans action dorée');
await cap('petit','#st2-verdict');
await motsCouleurs('6 trades');
// Un second jeu (refonte, étape 1) : tout perd également — aucune habitude ne se détache ; le mot du coach dit que c'est la
// façon de trader qui perd, « Voir ton edge », sans action dorée ni carte « À garder ».
await p.evaluate(()=>{const d=getUserData(), j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  const hh=x=>[Math.floor(x/3600),Math.floor(x%3600/60),x%60].map(v=>String(v).padStart(2,'0')).join(':');
  Object.keys(d.accounts).forEach(k=>delete d.accounts[k]);d.liens=[];
  const tr=[];for(let k=1;k<=26;k++){const dt=j(k), w=new Date(dt+'T12:00:00').getDay();if(!w||w===6)continue;
    for(let i=0;i<8;i++){const t0=9*3600+i*300, net=-5+(i%2?0.5:-0.5);tr.push({id:'Q'+k+'-'+i,sym:'MNQZ6',qty:1,sens:i%2?'S':'L',ent:21000,sor:21000,brut:Math.round((net+1.3)*100)/100,date:dt,t0:hh(t0),t1:hh(t0+60),sec:60})}}
  const jr={};tr.forEach(t=>{jr[t.date]=(jr[t.date]||0)+t.brut-1.3*t.qty});
  d.accounts['Q-1']={propFirm:'Firme Test',size:50000,phase:'challenge',state:'active',displayName:'Test 50K',createdAt:j(40),dailyLoss:0,
    challenge:{target:3000,days:Object.keys(jr).sort().map(dt=>Object.assign(emptyDay(),{date:dt,pl:Math.round(jr[dt]*100)/100,status:'validated',validated:true})),tv:{frais:1.3,trades:tr,fraisJour:{}}},funded:{target:250,days:[]}};
  window._st2T=null;renderStats()});await p.waitForTimeout(250);
const eg=await p.evaluate(()=>{const D=window._st2D, fa=document.getElementById('st2-faire');
  return {perd:/c’est l’ensemble de ta façon de trader qui perd/.test(fa.textContent),lien:!!fa.querySelector('.st2-ct.faire [data-rub="edge"][data-aller="st2-b-equation"]'),
    or:fa.querySelectorAll('.st2-or').length,f:D.cts.fuites.length,garder:!!fa.querySelector('.st2-ct.force'),seul:fa.querySelector('.st2-faire-g').classList.contains('st2-faire-1'),
    rep:document.querySelector('#st2-erreurs p.st2-rep').textContent}});
ok(eg.perd&&eg.lien&&eg.or===0&&eg.f===0,'tout perd également : « c’est l’ensemble de ta façon de trader qui perd », « Voir ton edge », aucune action dorée'+(eg.perd&&eg.lien&&eg.or===0&&eg.f===0?'':' '+JSON.stringify(eg)));
ok(/^Aucune habitude ne te coûte nettement plus que tes autres trades/.test(eg.rep),'Tes erreurs : « '+eg.rep+' »');
await cap('coach_perd','#st2-faire');
await motsCouleurs('tout perd également');
// Les données du test sans le motif de revanche : aucune habitude ne passe ; « À surveiller » si l'une approche, sans action dorée.
await p.evaluate(s=>{userDataCache=JSON.parse(s);delete userDataCache.accounts['ST-E-C'];window._st2T=null;renderStats()},sauve);await p.waitForTimeout(250);
const sv=await p.evaluate(()=>{const D=window._st2D, K=D.cts, fa=document.getElementById('st2-faire'), E=D.lec.edge;
  const etat=K.fuites.length?'faire':E&&E.na>=30&&E.ma<0&&st2Passe(E)?'perd':K.surv.length?'surveiller':'autre';
  return {etat,txt:fa.textContent,or:fa.querySelectorAll('.st2-or').length,surv:K.surv.map(c=>c.id).join(', ')}});
ok(sv.etat==='faire'||sv.or===0,'sans constat qui passe, aucune action dorée ('+sv.etat+')');
ok(sv.etat!=='surveiller'||(/À surveiller : /.test(sv.txt)&&/pas encore net/.test(sv.txt)),'une habitude qui approche sans passer : « À surveiller », son chiffre, « pas encore net » ('+(sv.surv||'aucune')+')');
await cap('coach_surveiller','#st2-faire');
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
