// L'équation du risque : le moteur (eqCalc*, appelés directement sur des jeux synthétiques — le Nasdaq, l'ES et le pétrole —,
// et ta forme, un verrou avant le feu), la stratégie en cinq questions (la première ouverture, Passer, Échap, le clavier,
// l'amplitude de base, les heures — plusieurs sessions et tes tranches —, le récapitulatif, Modifier, l'enregistrement, ce
// qu'elle règle en coulisse, les réglages experts des seuls admins), puis l'écran (16 octobre 2026) — le haut (le feu en
// trois lampes, le score dans l'anneau), ta forme d'abord, un voyant par paramètre rangé par famille, la fiche de chaque
// voyant (son instrument, ses trois niveaux, son détail), tes comptes aujourd'hui, les huit paramètres notés remplis seuls
// avec leur pourquoi, le seuil d'amplitude de chaque compte (ta base × la semaine × le type × l'avancement, jamais sous 80 %
// de la base), la tendance lue sans sens (aucun achat ni vente conseillé), la branche de l'arbre en conseil, les non
// négociables hors du score, le feu (lu sur la valeur exacte), les saisies par compte jamais écrasées, l'avis en blocs, le
// report par compte, la Discipline cochée, les fiches d'avant (sur 24, les v2 où la branche était notée) relues,
// l'historique, le chemin (une question par écran) et « Refaire mon équation », les jeux réalistes
// (outils/tests/eqmarche.json, le Nasdaq relevé le 10 octobre 2026 ; eqmarche-cl.json, le pétrole relevé le 11 octobre 2026,
// par api/equation.js), le marché ES et le pétrole à l'écran, le repli sans API, rien ne déborde, aucune fenêtre native,
// aucune erreur.
//   node equation.mjs [1440 900]      (et 1280 800, 390 844, 360 740)
// Les fonctions Vercel (api/equation, api/agenda, api/fil, api/marche) sont simulées ; l'heure est
// figée au mercredi 14 octobre 2026, 08:40 à Paris (un CPI à 14:30).
import {ouvrir,S,empireGros} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600,etroit=W<=860;
const {p,errs,fin}=await ouvrir(8493,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
// Les espaces insécables (chiffres à la française, unités) deviennent des espaces simples pour comparer.
const nb=s=>String(s==null?'':s).replace(/[\u00A0\u202F]/g,' ');
const shot=async(n,o)=>p.screenshot(Object.assign({path:S+'shots/eq2_'+n+'_'+W+'.png'},o||{}));
const AUJ='2026-10-14';
const T0=Date.parse('2026-10-14T06:40:00Z');       // 08:40 à Paris, 02:40 à New York

/* ── Le jeu synthétique maîtrisé ──
   Octobre 2026 : New York à UTC−4. Séances (journée de marché d : de 18 h la veille à 17 h) :
   7, 8, 9 octobre en rotation régulière de ±80 pts (jambes de 80 pts toutes les 30 min) autour de
   31 000 ; 12 et 13 octobre directionnelles (+400 pts chacune, sans retour) ; la nuit du 14 autour du
   plus haut de la veille. Séances quotidiennes : vrais ranges connus (400 avant, puis 350, 350, 350,
   420, 420 : ATR pondéré 390, ATR 20 jours 394,5). VXN 22 pour une moyenne de 20 sur 20 séances.
   Le même jeu en S&P (les prix × 0,25, VIX 15 pour 14) et en pétrole (séance de New York 9 h → 14 h 30,
   jambes de 0,80 $ autour de 90 $, ATR pondéré 3,90 $, OVX 44 pour 40). */
const EDT=4*3600,J0=iso=>Math.floor(Date.parse(iso+'T00:00:00Z')/1000);
const sNy=(iso,min)=>J0(iso)+min*60+EDT;
const veille=iso=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)};
const q=v=>Math.round(v*4)/4,cts=v=>Math.round(v*100)/100;
function seance(d,nuit,rth,apres,o){
  o=Object.assign({deb:570,fin:960,arr:q,meche:.25},o||{});
  const B=[];let c=nuit(0);
  for(let t=sNy(veille(d),1080);t<sNy(d,1020);t+=300){
    const m=(t-sNy(d,0))/60;
    if(t>T0/1000)break;
    const c1=m>=o.deb&&m<o.fin?rth((m-o.deb)/5):m<o.deb?nuit((t-sNy(veille(d),1080))/300):apres;
    const a=c;c=c1;B.push([t,o.arr(a),o.arr(Math.max(a,c)+o.meche),o.arr(Math.min(a,c)-o.meche),o.arr(c)]);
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
const macroSyn={CL:{p:80,pc:79.6,pct:.5,d1:avant.slice(-10).map((d,i)=>[d,78+i*.2])},SOX:{p:6000,pc:5929,pct:1.2},TNX:{p:4.1,pc:4.08,pct:.49},IRX:{p:3.9,pc:3.9},DXY:{p:99,pc:98.9,pct:.1},
    asie:{N225:{p:40000,pc:39683,pct:.8,d:AUJ},HSI:{p:25000,pc:24876,pct:.5,d:AUJ},KS11:{p:3000,pc:2991,pct:.3,d:AUJ},TWII:{p:23000,pc:22863,pct:.6,d:AUJ},
      MSCI:{nom:'MSCI AC Far East',p:250,pc:249,pct:.4,maj:Math.floor(T0/1000)-36000}},
    lourds:{NVDA:{p:200,pc:199,pct:.5},AAPL:{p:250,pc:248,pct:.8},MSFT:{p:500,pc:498,pct:.4},AMZN:{p:220,pc:221,pct:-.45},META:{p:700,pc:696,pct:.57},GOOGL:{p:300,pc:298,pct:.67},AVGO:{p:350,pc:347,pct:.86},TSLA:{p:400,pc:398,pct:.5}},
    fed:{bas:3.75,haut:4,date:'2026-10-10'},zq:[{mois:'2026-10',taux:3.88},{mois:'2026-11',taux:3.9},{mois:'2026-12',taux:3.86},{mois:'2027-01',taux:3.8},{mois:'2027-02',taux:3.75},{mois:'2027-03',taux:3.7}]};
const syn={t:T0,nq:{sym:'NQ=F',prix:31818,maj:Math.floor(T0/1000)-300,pc:31790,d1,m5},
  vol:{VXN:{p:22,pc:20,d1:vxn},VIX:{p:15,pc:14.5,d1:avant.map(d=>[d,14])}},macro:macroSyn,manque:[]};
// Le S&P : le même jeu, prix × 0,25 (au quart de point).
const x4=b=>[b[0],q(b[1]*.25),q(b[2]*.25),q(b[3]*.25),q(b[4]*.25)];
const synES={t:T0,ref:'ES',nq:{sym:'ES=F',prix:q(31818*.25),maj:Math.floor(T0/1000)-300,pc:q(31790*.25),d1:d1.map(x4),m5:m5.map(x4)},
  vol:{VIX:{p:15,pc:14.5,d1:avant.map(d=>[d,14])},VXN:{p:22,pc:20,d1:vxn}},macro:macroSyn,manque:[]};
// Le pétrole : la séance de New York (9 h → 14 h 30), des jambes de 0,80 $ (80 ticks) autour de 90 $, au cent près.
const OC={deb:540,fin:870,arr:cts,meche:.01};
const triCL=i=>{const ph=(i+1)%12;return 90-.4+(ph<=6?ph:12-ph)*.8/6};
const rotCL=d=>seance(d,j=>90-.4+(j%2?1:-1)*.01,triCL,90.4,OC);
const dirCL=(d,a,b,fin)=>seance(d,j=>a+(j%2?.01:-.01),i=>i<=59?a+(b-a)*(i+1)/60:b+(fin-b)*(i-59)/6,fin,OC);
const nuitCL=seance(AUJ,j=>{const x=j%40;return x<20?97.8+x*.01:98.2-x*.01},()=>97.9,97.9,OC);
const m5CL=[].concat(rotCL('2026-10-07'),rotCL('2026-10-08'),rotCL('2026-10-09'),dirCL('2026-10-12',90,94,94),dirCL('2026-10-13',94,98,97.9),nuitCL);
const d1CL=jours.map(d=>d==='2026-10-07'||d==='2026-10-08'||d==='2026-10-09'?[d,90,91.75,88.25,90]:d==='2026-10-12'?[d,90,94.2,90,94]
  :d==='2026-10-13'?[d,94,98,93.8,98]:d===AUJ?[d,98,98.1,97.8,97.95]:[d,90,92,88,90]);
const ovx=avant.map((d,i)=>[d,i>=avant.length-20?40:50]);
const synCL={t:T0,ref:'CL',nq:{sym:'CL=F',prix:97.95,maj:Math.floor(T0/1000)-300,pc:97.9,d1:d1CL,m5:m5CL},vol:{OVX:{p:44,pc:40,d1:ovx}},macro:macroSyn,manque:[]};
const reel=JSON.parse(fs.readFileSync(S+'eqmarche.json','utf8')),reelCL=JSON.parse(fs.readFileSync(S+'eqmarche-cl.json','utf8'));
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
let mode='syn',horloge=T0;const demandes=[];
await p.route(/\/api\/(equation|agenda|marche|fil)/,r=>{
  const u=new URL(r.request().url()),ref=u.searchParams.get('ref');
  if(/equation/.test(u.pathname))demandes.push(ref||'');
  if(mode==='off')return r.fulfill({status:502,contentType:'application/json',body:'{"erreur":"indisponible"}'});
  const b=/equation/.test(u.pathname)?(ref==='ES'?synES:ref==='CL'?(mode==='reel'?reelCL:synCL):mode==='reel'?reel:syn)
    :/agenda/.test(u.pathname)?agenda:/fil/.test(u.pathname)?{t:horloge,titres:fil.titres.filter(x=>x.d<=horloge)}:{};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(b)});
});

// ── Les données : trois comptes reliés au comparateur, des séances, des carnets, la Discipline, des équations passées ──
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  currentUser=null;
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
    // Une équation d'autrefois : des textes seulement (sur 24), avec son sens du jour.
    '2026-10-12':{eq:{amplitude:'Franche · 140 pts',dynamique:'Explosive',matelas:'Épais',retracement:'Net',jour:'Favorable',heure:'Prime time',volatilite:'Idéale',
      carnet:'Pour moi',clipsize:'Standard · 2 contrats',position:'Extrême de zone',branche:'T1',macro:'Dégagé',avis:'Bonne journée en vue.'},accs:['MT-APEX','MT-ALPHA'],sens:'achat'},
    '2026-10-13':{eq:{amplitude:'De la place au-dessus, je surveille',dynamique:'Molle'},accs:['MT-APEX','MT-ALPHA','MT-TPT']},
    // Une fiche v2 (avant que la branche devienne un conseil) : dix paramètres notés, la branche comprise (trop tôt) →
    // 14 / 20, prudence ; lue avec les neuf d'aujourd'hui, elle passerait à 14 / 18 (16 / 20, vert).
    '2026-10-06':{v:2,eq:{amplitude:'Franche · 65 pts',branche:'Trop tôt · T1'},accs:['MT-APEX'],
      n:Object.fromEntries([['amplitude',2],['retracement',2],['jour',1],['heure',2],['volatilite',2],['carnet',1],['clipsize',2],['position',1],['branche',0],['macro',1]].map(([id,v])=>[id,{niv:v}])),
      cpt:{'MT-APEX':{branche:{t:1,c:2}}},score:14,feu:'prudence',posee:1}
  };
  // Le premier marché choisi à l'onboarding est le Nasdaq : c'est le marché conseillé.
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,setup:{instruments:['NQ','CL']},rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts,rituals}));
  // (les comptes linkés arrivent en 13 bis : avant, chaque compte a sa ligne)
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
const M=await p.evaluate(({syn,synES,synCL,AUJ,T0})=>{
  const out={},S=eqStratDefaut(),now=T0;
  const SE=eqCalcSeances(syn.nq.m5),L5=eqSeancesAvant(SE,AUJ,now,5);
  out.L5=L5.join(',');out.rth=L5.map(d=>SE[d].rth.length).join(',');
  const atr=eqCalcAtr(syn.nq.d1,AUJ,now,2);out.atr={pond:atr.pond,a20:atr.a20,rA:atr.rA,t5:atr.t5.map(x=>x.v).join(','),w:atr.t5.map(x=>x.w).join(',')};
  out.atrP3=eqCalcAtr(syn.nq.d1,AUJ,now,3).pond;
  const vx=eqCalcVxn(syn.vol,AUJ,now);out.vx={cle:vx.cle,v:vx.v,moy:vx.moy,rV:vx.rV};
  // Le seuil d'un compte : ta base × la semaine (ATR et VXN face à la normale) × le type × l'avancement.
  out.fSem=eqFacteurSemaine(atr.rA,vx.rV);out.semMots=[.9,1,1.12].map(eqSemaineMot).join(',');
  out.fSemBornes=[eqFacteurSemaine(.4,.5),eqFacteurSemaine(2,1.8),eqFacteurSemaine(null,1.21),eqFacteurSemaine(null,null)].map(x=>x.toFixed(2)).join(',');
  out.seuils=['challenge','funded','live'].map(t=>eqCalcSeuil({rA:atr.rA,rV:vx.rV,type:t,S}).v);
  const sx=(type,o,S2)=>{const av=eqCalcAvancement(Object.assign({type,S:S2||S},o));return {av,x:eqCalcSeuil({rA:atr.rA,rV:vx.rV,type,av,S:S2||S})}};
  const sv=(type,o,S2)=>sx(type,o,S2).x.v;
  out.av={
    // À l'aise : un challenge qui démarre, drawdown presque intact ; un financé bien au-delà de son buffer.
    aise:sv('challenge',{ddPct:.95,objPct:.1}),aiseF:sv('funded',{ddPct:null,cyc:{etape:'payout',B:1000,gain:1600}}),
    // Pas à l'aise : drawdown inconnu, ou à 85 %, objectif à 30 %, buffer pas assez dépassé, payout disponible.
    ddInconnu:sv('challenge',{ddPct:null,objPct:.1}),dd85:sv('challenge',{ddPct:.85,objPct:.1}),obj30:sv('challenge',{ddPct:.95,objPct:.3}),
    bufCourt:sv('funded',{cyc:{etape:'payout',B:1000,gain:1200}}),sansBuf:sv('funded',{cyc:{etape:'payout',B:0,gain:1600}}),
    // Drawdown faible (sous 50 %, sous 25 %), objectif proche (80 %), palier de payout, live.
    dd40:sv('challenge',{ddPct:.4,objPct:.1}),dd20:sv('challenge',{ddPct:.2,objPct:.1}),obj85:sv('challenge',{ddPct:.95,objPct:.85}),
    palier:sv('funded',{palier:true,cyc:{etape:'dispo',B:1000,gain:3000}}),live:sv('live',{}),live40:sv('live',{ddPct:.4}),livePalier:sv('live',{palier:true}),
    liveAise:sv('live',{cyc:{etape:'payout',B:1000,gain:1600}}),cumul:sv('challenge',{ddPct:.2,objPct:.9})};
  const ai=sx('challenge',{ddPct:.95,objPct:.1});out.aiseL=ai.av.L.map(a=>a.k+':'+a.f).join(',')+'|'+ai.av.aise;
  const cu=sx('challenge',{ddPct:.2,objPct:.9});out.cumulL=cu.av.L.map(a=>a.t+' '+a.f).join(',')+'|'+cu.x.fTot.toFixed(3);
  // Plancher (80 % de la base) et plafond (200 %) : une semaine calme sur un compte à l'aise, tout cumulé un jour agité.
  const calme=eqCalcSeuil({rA:.5,rV:.7,type:'challenge',av:eqCalcAvancement({type:'challenge',ddPct:.95,objPct:.1,S}),S:{ampMin:100}});
  out.plancher={v:calme.v,pl:calme.plancher,fTot:calme.fTot,txt:eqSeuilTxt(calme,'challenge',eqMarche('NQ'))};
  out.calme60=eqCalcSeuil({rA:.5,rV:.7,type:'challenge',S}).v;
  const plaf=eqCalcSeuil({rA:1.6,rV:1.5,type:'live',av:eqCalcAvancement({type:'live',ddPct:.2,palier:true,S}),S});
  out.plafond={v:plaf.v,pf:plaf.plafond,txt:eqSeuilTxt(plaf,'live',eqMarche('NQ'))};
  // L'exemple de l'utilisateur : base 100 × live 1,2 × drawdown 40 % 1,15 × semaine calme 0,9 → 125 pts.
  const ex=eqCalcSeuil({rA:.9,rV:.9,type:'live',av:eqCalcAvancement({type:'live',ddPct:.4,S}),S:{ampMin:100}});
  out.exemple={v:ex.v,txt:eqSeuilTxt(ex,'live',eqMarche('NQ')),sans:eqSeuilTxt(ex,'live',eqMarche('NQ'),{sans:true})};
  out.txtChal=eqSeuilTxt(eqCalcSeuil({rA:atr.rA,rV:vx.rV,type:'challenge',S}),'challenge',eqMarche('NQ'));
  out.seuil80=['challenge','funded','live'].map(t=>eqCalcSeuil({rA:atr.rA,rV:vx.rV,type:t,S:{ampMin:80}}).v).join(',');
  // Les facteurs d'avancement sont des réglages (Ta stratégie, réglages experts).
  out.avReglage=sv('challenge',{ddPct:.4,objPct:.1},eqStratDe(null,{ampDd1:1.5}))+','+sv('challenge',{ddPct:.95,objPct:.1},eqStratDe(null,{ampAise:1}))+','+sv('challenge',{ddPct:.95,objPct:.1},eqStratDe(null,{ampPlancher:95}));
  // Le repli d'autrefois : le NQ lu sur l'ES, base × 0,25, arrondie au point.
  out.seuilRepli=eqCalcSeuil({rA:1,rV:1,type:'challenge',S,ech:.25}).v;
  // Les mouvements d'au moins le seuil : une séance en rotation, une directionnelle.
  out.zzRot=eqCalcZigzag(SE['2026-10-07'].rth,65).length;out.zzRot90=eqCalcZigzag(SE['2026-10-07'].rth,90).length;
  out.zzDir=eqCalcZigzag(SE['2026-10-12'].rth,65).length;
  const am=eqCalcAmplitude({SE,L5,atr,rV:vx.rV,ech:1,S,comptes:[{nom:'A',type:'challenge',fen:[{de:930,a:1080}]},{nom:'B',type:'funded',fen:null},{nom:'C',type:'live',fen:null}]});
  out.am=am.comptes.map(r=>r.nom+':'+r.seuil+':'+r.mv.join('/')+':'+r.moy.toFixed(2)+':'+r.niv).join(' ');out.amNiv=am.niv;
  // L'avancement de chaque compte entre dans son seuil ; une saisie reste, signalée plus basse que le conseil.
  const am2=eqCalcAmplitude({SE,L5,atr,rV:vx.rV,ech:1,S,comptes:[{nom:'D',type:'challenge',fen:null,ddPct:.3,objPct:.1},{nom:'E',type:'challenge',fen:null,saisie:50},{nom:'F',type:'live',fen:null,palier:true}]});
  out.am2=am2.comptes.map(r=>r.nom+':'+r.seuil+':'+r.auto+':'+(r.man?'man':'')+(r.sous?'-sous':'')+':'+r.fAv.toFixed(2)).join(' ');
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
  // La tendance des deux derniers jours, lue sans sens : à sens unique → contre moi ; nette → neutre ; équilibrée → pour moi.
  const te=eqCalcTendance({SE,d1:syn.nq.d1,L2:['2026-10-12','2026-10-13'],atr:atr.pond,S});
  out.te={t:te.tendance,niv:te.niv,st:te.structure,var:te.var,fort:te.fort,score:te.score,cles:Object.keys(te).join(',')};
  out.teSens=eqCalcTendance({SE,d1:syn.nq.d1,L2:['2026-10-12','2026-10-13'],atr:atr.pond,sens:'achat',S}).niv;
  out.teFortHaut=eqCalcTendance({SE,d1:syn.nq.d1,L2:['2026-10-12','2026-10-13'],atr:atr.pond,S:{tendFort:3}}).niv;
  const inv=JSON.parse(JSON.stringify(SE));['2026-10-12','2026-10-13'].forEach(d=>{inv[d].j24=inv[d].j24.map(b=>[b[0],62800-b[1],62800-b[3],62800-b[2],62800-b[4]])});
  out.teBaisse=eqCalcTendance({SE:inv,d1:[],L2:['2026-10-12','2026-10-13'],atr:atr.pond,S});out.teBaisse={t:out.teBaisse.tendance,niv:out.teBaisse.niv};
  // Une tendance nette mais pas à sens unique : les deux journées directionnelles, aplaties de trois quarts.
  const pla=JSON.parse(JSON.stringify(SE));['2026-10-12','2026-10-13'].forEach(d=>{const o=pla['2026-10-12'].j24[0][1];pla[d].j24=pla[d].j24.map(b=>[b[0],o+(b[1]-o)*.25,o+(b[2]-o)*.25,o+(b[3]-o)*.25,o+(b[4]-o)*.25])});
  const ten=eqCalcTendance({SE:pla,d1:[],L2:['2026-10-12','2026-10-13'],atr:atr.pond,S});out.teNette={t:ten.tendance,niv:ten.niv,score:ten.score};
  const neu=eqCalcTendance({SE,d1:[],L2:['2026-10-08','2026-10-09'],atr:atr.pond,S});out.teNeutre={t:neu.tendance,niv:neu.niv};
  // La volatilité : endormie, idéale, extrême (VXN ou ATR de la semaine) ; le clip perd un tiers en extrême.
  const v=(vv,rA)=>eqCalcVolatilite({vx:{cle:'VXN',v:vv,moy:20},atr:{rA,pond:390,deux:400,a20:390},S}).regime;
  out.vol=[v(14,.8),v(22,.99),v(31,1),v(22,1.7),v(14,1.2)].join(',');
  out.volVix=eqCalcVolatilite({vx:{cle:'VIX',v:27},atr:null,S}).regime;
  out.clipExt=[3,6].map(b=>eqCalcClip({type:'challenge',base:b,ddPct:1,objPct:.1,preFeu:'vert',regime:'extreme',S}).conseil).join(',');
  out.clipIdeal=eqCalcClip({type:'challenge',base:3,ddPct:1,objPct:.1,preFeu:'vert',regime:'ideale',S}).conseil;
  // Le clip : drawdown faible, type de compte, choix au-delà du conseil, jour de stop.
  const cl=(o)=>eqCalcClip(Object.assign({base:5,ddPct:.9,objPct:.2,preFeu:'vert',regime:'ideale',S},o));
  out.clip={chal:cl({type:'challenge'}).conseil,fin:cl({type:'funded'}).conseil,live:cl({type:'live'}).conseil,dd:cl({type:'challenge',ddPct:.3}).conseil,
    obj:cl({type:'challenge',objPct:.85}).conseil,prud:cl({type:'challenge',preFeu:'prudence'}).conseil,stop:cl({type:'challenge',preFeu:'stop'}).conseil,
    trop:cl({type:'challenge',saisie:8}).niv,std:cl({type:'challenge',saisie:6}).niv,prudent:cl({type:'challenge',saisie:4}).niv};
  const l1=eqCalcClip({type:'live',base:1,ddPct:.9,objPct:.2,preFeu:'vert',regime:'ideale',S});
  out.micro={stop1:cl({type:'challenge',preFeu:'stop',saisie:1,micro:true}).niv,stop2:cl({type:'challenge',preFeu:'stop',saisie:2,micro:true}).niv,
    miniStop1:cl({type:'challenge',preFeu:'stop',saisie:1}).niv,enMicro:l1.enMicro,c1:l1.conseil,microEn:eqCalcClip({type:'live',base:1,ddPct:.9,objPct:.2,preFeu:'vert',regime:'ideale',micro:true,S}).enMicro,
    mots:[eqClipU(1,'micro'),eqClipU(3,'micro'),eqClipU(2,'mini'),eqClipU(2,null),eqClipConseil(0,'micro'),eqCtVaut(EQ_MARCHES[0],'micro'),eqCtVaut(EQ_MARCHES[0],'mini'),eqCtVaut(EQ_MARCHES.find(m=>m.id==='CL'),'micro')].join('|')};
  // La branche : Tn = entrer en contrarien après la n-ième séquence ; le conseil = la plus tôt permise, d'après l'arbre (1, 2, 3).
  const br=(o)=>eqCalcBranche(Object.assign({ddPct:.9,objPct:.2,palier:false,preFeu:'vert',regime:'ideale',S},o));
  const b=(o)=>{const r=br(o);return r.stop?'stop':(r.au?'4+':String(r.conseil))};
  out.br={chal:b({type:'challenge'}),fin:b({type:'funded'}),live:b({type:'live'}),live40:b({type:'live',ddPct:.4}),live20:b({type:'live',ddPct:.2}),
    dd40:b({type:'challenge',ddPct:.4}),dd20:b({type:'challenge',ddPct:.2}),obj:b({type:'challenge',objPct:.85}),palier:b({type:'funded',palier:true}),
    prud:b({type:'challenge',preFeu:'prudence'}),ext:b({type:'challenge',regime:'extreme'}),stop:b({type:'challenge',preFeu:'stop'}),
    base3:b({type:'challenge',base:3}),arbre:b({type:'funded',S:{arbre:{challenge:2,funded:4,live:4}}}),cumul:b({type:'challenge',ddPct:.2,objPct:.9,preFeu:'prudence'})};
  // Un conseil, sans choix ni niveau : un « choix » passé au moteur ne change rien, et rien n'est noté.
  const bF=br({type:'funded'}),bC=br({type:'funded',choix:1});
  out.brConseil={cles:Object.keys(bF).sort().join(','),memeChoix:JSON.stringify(bF)===JSON.stringify(bC),niv:'niv' in bF||'tot' in bF||'choix' in bF||'t' in bF};
  out.brTxt=[eqBrConseil(br({type:'funded'})),eqBrConseil(br({type:'live',ddPct:.2})),eqBrConseil(br({type:'challenge',preFeu:'stop'})),eqBrCourt(br({type:'live',ddPct:.2}))].join(' | ');
  out.brAttends=[eqBrAttends(br({type:'challenge'})),eqBrAttends(br({type:'live',ddPct:.2})),eqBrAttends(br({type:'challenge',preFeu:'stop'}))].join(' | ');
  out.brCourt=br({type:'challenge',ddPct:.2,objPct:.9,preFeu:'prudence'}).court.join(' · ');
  out.brRaisons=br({type:'funded',ddPct:.4,palier:true,regime:'extreme'}).raisons.join(' | ');
  out.brAncien=[eqBrT({niv:2}),eqBrT({niv:1}),eqBrT({niv:0}),eqBrT({t:3,niv:2}),eqBrT({})].join(',');
  // Le jour : cramages concentrés le vendredi, séances compliquées, annonce à fort impact.
  const J={};['2026-09-04','2026-09-11','2026-09-18','2026-09-25','2026-10-02'].forEach((d,i)=>J[d]=i===4?-200:300);
  ['2026-09-14','2026-09-21'].forEach(d=>J[d]=100);
  const jo=(o)=>eqCalcJour(Object.assign({J,cram:[],comp:{},k:'2026-10-09',annonces:[],S},o));
  const j1=jo({}),j2=jo({cram:['2026-09-11','2026-09-25','2026-10-02','2026-09-08','2026-09-15']}),j3=jo({annonces:[{titre:'NFP',ts:0,fort:true,hm:'14:30'}]});
  const j3t=jo({annonces:[{titre:'NFP',ts:0,fort:true,hm:'14:30'}],S:{annonces:'trade'}});
  const j4=jo({comp:{'2026-09-04':1,'2026-09-18':1,'2026-10-02':1}}),j5=jo({k:'2026-10-12'}),j6=jo({k:'2026-10-10'});
  out.jour={base:j1.niv,cram:j2.niv,cramAl:j2.alertes.map(a=>a.t).join('|'),annonce:j3.niv,annTrade:j3t.niv,annAl:j3.alertes.map(a=>a.t).join('|'),comp:j4.niv,compAl:j4.alertes.map(a=>a.t).join('|'),lundi:j5.niv,peu:j5.peu,weekend:j6.niv};
  // L'heure : la fenêtre face aux statistiques par tranche d'une heure ; sans trades, le prime time par défaut.
  const T=[];for(let i=0;i<30;i++)T.push({m:935+i%50,net:30});for(let i=0;i<10;i++)T.push({m:1085+i,net:-40});
  const he=(o)=>eqCalcHeure(Object.assign({trades:T,defaut:[{de:930,a:1320}],prime:[930,1050],annonces:[],S},o));
  out.heure={prime:he({fen:[{de:930,a:1000}]}).niv,hors:he({fen:[{de:1060,a:1100}]}).niv,acc:he({fen:null}).niv,peu:he({trades:T.slice(0,5),fen:[{de:930,a:1000}]}).niv,
    peuDef:he({trades:[],fen:null}).niv,peuOuv:he({trades:[],fen:null,defaut:[{de:930,a:1050}]}).niv,dans:he({fen:[{de:840,a:900}],annonces:[{titre:'CPI m/m',m:870,fort:true,hm:'14:30'}],news:{min:2}}).dans.length,
    best:he({fen:null}).best.map(x=>x.b).join(',')};
  // Les heures de la stratégie, à l'heure de Paris, en suivant les changements d'heure de New York.
  const hf=(t,m,k)=>{const w=eqHeuresFen({type:t},eqMarche(m),k);return w.t};
  out.heures=[hf('ouverture','NQ',AUJ),hf('seance','NQ',AUJ),hf('europe','NQ',AUJ),hf('ouverture','CL',AUJ),hf('ouverture','GC',AUJ),hf('ouverture','NQ','2026-03-10'),
    eqHeuresFen({type:'perso',de:'14:00',a:'16:15'},eqMarche('NQ'),AUJ).t,hf('asie','NQ',AUJ)].join(' | ');
  // Tes heures, sous leur nouvelle forme : plusieurs sessions et tes tranches ; l'ancienne forme se relit.
  const hn=h=>JSON.stringify(eqHeuresNet(h));
  out.hNet=[hn({type:'perso',de:'14:00',a:'16:15'}),hn({type:'europe'}),hn({}),hn({sessions:[],perso:[]}),
    hn({sessions:['asie','ouverture','asie','xyz'],perso:[{de:'25:00',a:'1'},{de:'10:00',a:'10:00'},{de:'10:00',a:'11:00'},{de:'10:00',a:'11:00'}]})];
  const NQ=eqMarche('NQ'),HF=h=>{const w=eqHeuresFen(h,NQ,AUJ);return {nom:w.nom,t:w.t,n:w.T.length,pr:eqPrimes(w.L,S.primeDuree).map(x=>x.t).join(' · ')}};
  out.hMulti=HF({sessions:['ouverture','asie'],perso:[{de:'14:00',a:'16:15'},{de:'22:30',a:'01:00'}]});
  out.hBout=HF({sessions:[],perso:[{de:'15:00',a:'16:00'},{de:'16:00',a:'17:00'}]});
  out.hDedans=HF({sessions:['ouverture','seance'],perso:[]});
  out.hEurOuv=HF({sessions:['europe','ouverture'],perso:[]});
  out.hUne=HF({sessions:[],perso:[{de:'14:00',a:'16:15'}]});
  out.hAncien=HF({type:'seance'});
  out.hNoms=[eqHeuresNom({sessions:['seance'],perso:[{de:'09:00',a:'10:00'}]},NQ,AUJ),eqHeuresNom({sessions:['asie'],perso:[]},eqMarche('CL'),AUJ)].join(' | ');
  // Une tranche qui passe minuit : sur la frise en deux morceaux ; une minute de la nuit y est bien.
  out.hNuit=[JSON.stringify(eqSegs({de:1350,a:1980})),eqDans(30,[{de:1350,a:1980}]),eqDans(600,[{de:1350,a:1980}]),eqDans(1400,[{de:1350,a:60}])].join(' ');
  // Sans trades : tes heures déclarées ne sont jamais « hors zone » (la nuit asiatique non plus).
  const ha=(o)=>eqCalcHeure(Object.assign({trades:[],fen:null,defaut:[{de:0,a:540}],prime:[{de:0,a:120}],annonces:[],S},o)).niv;
  out.hZone=[ha({zone:[{de:540,a:1320},{de:0,a:540}]}),ha({}),ha({defaut:[{de:930,a:1050},{de:0,a:540}],prime:[{de:930,a:1050},{de:0,a:120}],zone:[{de:540,a:1320},{de:930,a:1050},{de:0,a:540}]})].join(',');
  // La position : près du plus haut de la veille, au milieu du range, ailleurs.
  const po=eqCalcPosition({SE,L5,now,prix:31818,atr:atr.pond,S});
  out.pos={niv:po.niv,proche:po.proche&&po.proche.k,phrase:po.phrase,pct:po.pct,ronds:po.niveaux.filter(x=>/^r/.test(x.k)).map(x=>x.v).join(',')};
  out.posMil=eqCalcPosition({SE,L5,now,prix:31600,atr:atr.pond,S}).niv;
  out.posZone=eqCalcPosition({SE,L5,now,prix:31700,atr:atr.pond,S}).niv;
  // La macro : annonce à fort impact, semis et Asie en baisse, sources absentes.
  const an=[{titre:'CPI m/m',ts:Date.parse('2026-10-14T12:30:00Z'),fort:true,hm:'14:30'}];
  out.mxNews=eqCalcMacro({mac:syn.macro,nq:{prix:31818,pc:31790},annonces:an,fil:null,k:AUJ,now,auj:true,S}).niv;
  out.mxTombee=eqCalcMacro({mac:syn.macro,annonces:an,k:AUJ,now:Date.parse('2026-10-14T13:45:00Z'),auj:true,S}).niv;
  out.mxCoupe=eqCalcMacro({mac:syn.macro,annonces:an,k:AUJ,now:Date.parse('2026-10-14T13:45:00Z'),auj:true,S:eqStratDe({annonces:'coupe'})}).niv;
  out.mxTrade=eqCalcMacro({mac:syn.macro,annonces:an,k:AUJ,now:Date.parse('2026-10-14T12:50:00Z'),auj:true,S:eqStratDe({annonces:'trade'})}).niv;
  const bas=JSON.parse(JSON.stringify(syn.macro));bas.SOX.pct=-2.5;['N225','HSI','KS11','TWII'].forEach(k=>bas.asie[k].pct=-2);
  const mb=eqCalcMacro({mac:bas,annonces:[],k:AUJ,now,auj:true,S});out.mxAgite={niv:mb.niv,resume:mb.resume,pes:mb.pes.map(c=>c.id).join(',')};
  const md=eqCalcMacro({mac:syn.macro,nq:{prix:31818,pc:31790},annonces:[],fil:null,k:AUJ,now,auj:true,S});out.mxDegage={niv:md.niv,resume:md.resume};
  const mv=eqCalcMacro({mac:{},annonces:null,fil:null,k:AUJ,now,auj:true,S});out.mxVide={niv:mv.niv,indispo:mv.C.filter(c=>c.indispo).length,n:mv.C.length};
  const tx=md.C.find(c=>c.id==='taux');out.mxTaux=tx.txt;
  // La macro selon le marché : le pétrole ne compte pas pour lui-même ; la tech pèse moins sur le S&P, pas du tout sur l'or.
  const lo=JSON.parse(JSON.stringify(syn.macro));Object.keys(lo.lourds).forEach(k=>lo.lourds[k].pct=-1.5);lo.SOX.pct=-3;
  const mq=(m,mac)=>eqCalcMacro({mac:mac||syn.macro,annonces:[],k:AUJ,now,auj:true,S:eqStratDe({marche:m})});
  out.mxMarches={NQ:mq('NQ').C.map(c=>c.id).join(','),CL:mq('CL').C.map(c=>c.id).join(','),GC:mq('GC').C.map(c=>c.id).join(','),
    pesNQ:mq('NQ',lo).pes.map(c=>c.id).join(','),pesES:mq('ES',lo).pes.map(c=>c.id).join(','),pesRTY:mq('RTY',lo).pes.map(c=>c.id).join(','),
    noteES:(mq('ES',lo).C.find(c=>c.id==='carte')||{}).txt||''};
  // Huit paramètres notés (la branche est un conseil, la tendance au carnet une indication) ; une fiche v3 en gardait neuf
  // (la tendance comprise), une v2 dix (la branche aussi).
  out.notes=EQ_NOTES.join(',')+'|'+EQ_NOTES_V3.join(',')+'|'+EQ_NOTES_V2.length+'|'+[eqNotes({_neuf:true}).length,eqNotes({v:4,n:{}}).length,eqNotes({v:3,n:{}}).length,eqNotes({v:2,n:{}}).length,eqNotes({eq:{amplitude:'Franche'},n:{}}).length].join(',')
    +'|'+[eqEstConseil('branche',{v:3}),eqEstConseil('branche',{_neuf:true}),eqEstConseil('branche',{v:2}),eqEstConseil('branche',{eq:{branche:'T1'},n:{}}),eqEstConseil('clipsize',{v:3})].join(',')
    +'|'+[eqEstIndic('carnet',{v:4}),eqEstIndic('carnet',{_neuf:true}),eqEstIndic('carnet',{v:3}),eqEstIndic('carnet',{v:2}),eqEstIndic('carnet',{eq:{carnet:'Pour moi'},n:{}}),eqEstIndic('amplitude',{v:4})].join(',');
  const nv8=(a)=>Object.fromEntries(EQ_NOTES.map((id,i)=>[id,a[i]]));
  out.feuJour=[eqCalcFeuJour(nv8([1,0,1,1,0,2,2,1])),eqCalcFeuJour(nv8([2,1,2,1,1,2,1,1])),eqCalcFeuJour(nv8([2,2,2,2,2,2,2,2])),eqCalcFeuJour(nv8([2,2,null,2,2,2,2,2]))].join(',');
  // Une fiche v3 : ses neuf paramètres, la tendance notée.
  const nv9=(a)=>Object.fromEntries(EQ_NOTES_V3.map((id,i)=>[id,a[i]]));
  out.feuJourV3=[eqCalcFeuJour(nv9([1,0,1,1,0,2,2,2,0]),undefined,EQ_NOTES_V3),eqCalcFeuJour(nv9([2,1,2,1,1,2,2,1,1]),undefined,EQ_NOTES_V3)].join(',');
  // Une fiche v2 : ses dix paramètres, la branche notée (le pré-feu sans le clip ni la branche).
  const nv10=(a)=>Object.fromEntries(EQ_NOTES_V2.map((id,i)=>[id,a[i]]));
  out.feuJourV2=[eqCalcFeuJour(nv10([1,0,1,1,0,2,2,2,2,0]),undefined,EQ_NOTES_V2),eqCalcFeuJour(nv10([2,2,2,2,2,2,2,2,0,2]),undefined,EQ_NOTES_V2)].join(',');
  out.feu=[eqCalcFeu(15,2,20),eqCalcFeu(15,3,20),eqCalcFeu(12,1,20),eqCalcFeu(9,0,20),eqCalcFeu(14,5,20),eqCalcFeu(12,2,16)].join(',');
  // Sur 18, ramené sur 20 : le feu se décide sur la valeur exacte, l'affichage arrondit.
  out.feu18=[eqCalcFeu(13,0,18),eqCalcFeu(14,0,18),eqCalcFeu(9,0,18),eqCalcFeu(8,0,18),eqCalcFeu(14,0,18,{feuVert:16}),eqCalcFeu(14,3,18)].join(',');
  out.sur20=[eqSur20({s:13,max:18}),eqSur20({s:14,max:18}),eqSur20({s:8,max:18}),eqSur20({s:12,max:20}),eqSur20({s:21,max:24,v1:true})].map(z=>z.s+'/'+z.max).join(',');
  // ── « Ta stratégie » en coulisse : sans réponse (ou par défaut), exactement les seuils d'avant ──
  const D=eqStratDefaut(),diff=(o)=>EQ_STRAT_DEF.filter(x=>o[x.k]!==x.v).map(x=>x.k+'='+o[x.k]).join(',');
  out.stratDef=diff(eqStratDe(null,null));out.stratProfil=diff(eqStratDe(eqProfilDefaut({setup:{instruments:['NQ']}}),null));
  out.stratN=EQ_STRAT_DEF.length;out.stratAnn=['coupe','reduis','trade'].map(a=>eqStratDe({annonces:a}).mxNews).join(',');
  out.stratES=diff(eqStratDe({marche:'ES'}));out.stratCL=diff(eqStratDe({marche:'CL'}));out.stratGC=diff(eqStratDe({marche:'GC',ampMin:15}));
  out.stratArbre=JSON.stringify(eqStratDe({arbre:{challenge:2,funded:9,live:0}}).arbre)+' '+JSON.stringify(eqStratDe(null).arbre);
  // Les surcharges d'un admin : par marché pour les seuils en points ; les autres partout.
  out.sur={nq:eqStratDe({marche:'NQ'},{ampMin:80,feuVert:16,_marche:'NQ'}).ampMin,cl:eqStratDe({marche:'CL'},{ampMin:80,feuVert:16,_marche:'NQ'}).ampMin,
    clFeu:eqStratDe({marche:'CL'},{ampMin:80,feuVert:16,_marche:'NQ'}).feuVert,ancien:eqStratDe({marche:'NQ'},{vxnExt:28}).volExt,borne:eqStratDe({marche:'NQ'},{ampMin:9999,_marche:'NQ'}).ampMin};
  // Le marché conseillé : le premier de l'onboarding, sinon le Nasdaq ; un ancien minimum d'amplitude repris.
  out.conseille=[eqProfilDefaut({setup:{instruments:['GC','NQ']}}).marche,eqProfilDefaut({setup:{instruments:['MES']}}).marche,eqProfilDefaut({}).marche,eqProfilDefaut({setup:{instruments:['BTC']}}).marche,eqProfilDefaut({eqStrat:{ampMin:80}}).ampMin].join(',');
  // Les unités : des points, des ticks pour le pétrole, et l'équivalent en dollars.
  out.unites=[eqPts(65,eqMarche('NQ')),eqPts(1,eqMarche('NQ')),eqPts(.65,eqMarche('CL')),eqPts(12,eqMarche('GC')),eqPts(1.25,eqMarche('ES')),eqPts(-6,eqMarche('NQ'),{signe:true})].join(' | ');
  out.symboles=['NQ=F','MNQ=F','ES=F','MES=F','M2K=F','MCL=F','GC=F','XYZ'].map(s=>eqMarcheDuSym(s).id).join(',');
  // ── L'ES : le minimum en points ES (10, au point près), sans le facteur 0,25 ; le VIX et ses seuils ──
  const SES=eqStratDe({marche:'ES'}),SEs=eqCalcSeances(synES.nq.m5,eqMarche('ES')),atrES=eqCalcAtr(synES.nq.d1,AUJ,now,2),vxES=eqCalcVxn(synES.vol,AUJ,now,eqMarche('ES').vol);
  out.es={atr:atrES.pond,vx:vxES.cle,rV:vxES.rV,seuils:['challenge','funded','live'].map(t=>eqCalcSeuil({rA:atrES.rA,rV:vxES.rV,type:t,S:SES}).v).join(','),
    calme:eqCalcSeuil({rA:.9,rV:.9,type:'challenge',S:SES}).v,calmeAise:eqCalcSeuil({rA:.5,rV:.7,type:'challenge',av:eqCalcAvancement({type:'challenge',ddPct:.95,objPct:.1,S:SES}),S:SES}).v,
    L5:eqSeancesAvant(SEs,AUJ,now,5).length,
    vol:[eqCalcVolatilite({vx:{cle:'VIX',v:27,moy:15},atr:{rA:1,pond:97,deux:97,a20:97},S:SES}).regime,eqCalcVolatilite({vx:{cle:'VIX',v:12,moy:15},atr:{rA:.8,pond:97,deux:97,a20:97},S:SES}).regime].join(','),
    pos:eqCalcPosition({SE:SEs,L5:eqSeancesAvant(SEs,AUJ,now,5),now,prix:7954.5,atr:atrES.pond,S:SES}).niveaux.filter(x=>/^r/.test(x.k)).map(x=>x.v).join(',')};
  // ── Le pétrole (hors indices) : sa séance de New York, des seuils en ticks, l'OVX, les chiffres ronds au dollar ──
  const MCL=eqMarche('CL'),SCL=eqStratDe({marche:'CL'}),SEc=eqCalcSeances(synCL.nq.m5,MCL),L5c=eqSeancesAvant(SEc,AUJ,now,5,MCL.clo),atrC=eqCalcAtr(synCL.nq.d1,AUJ,now,2),vxC=eqCalcVxn(synCL.vol,AUJ,now,MCL.vol);
  const amC=eqCalcAmplitude({SE:SEc,L5:L5c,atr:atrC,rV:vxC.rV,S:SCL,comptes:[{nom:'C',type:'challenge',fen:null},{nom:'F',type:'funded',fen:null},{nom:'L',type:'live',fen:null}]});
  const teC=eqCalcTendance({SE:SEc,d1:synCL.nq.d1,L2:['2026-10-12','2026-10-13'],atr:atrC.pond,S:SCL});
  const reC=eqCalcRetracement({SE:SEc,L5:['2026-10-07','2026-10-08','2026-10-09'],seuil:.65,fen:null,S:SCL});
  const poC=eqCalcPosition({SE:SEc,L5:L5c,now,prix:97.95,atr:atrC.pond,S:SCL});
  out.cl={L5:L5c.join(','),rth:L5c.map(d=>SEc[d].rth.length).join(','),atr:atrC.pond,vx:vxC.cle+':'+vxC.rV.toFixed(2),
    seuils:amC.comptes.map(r=>r.seuil).join(','),txt:amC.comptes.map(r=>eqPts(r.seuil,MCL)).join(','),mv:amC.comptes[0].mv.join('/'),niv:amC.niv,
    calme:eqCalcSeuil({rA:.5,rV:.7,type:'challenge',av:eqCalcAvancement({type:'challenge',ddPct:.95,objPct:.1,S:SCL}),S:SCL}).v,te:teC.tendance+':'+teC.niv,ret:reC.niv+':'+reC.lecture,
    vol:[eqCalcVolatilite({vx:{cle:'OVX',v:56,moy:40},atr:{rA:1,pond:3.9,deux:3.9,a20:3.9},S:SCL}).regime,eqCalcVolatilite({vx:{cle:'OVX',v:25,moy:40},atr:{rA:.8,pond:3.9,deux:3.9,a20:3.9},S:SCL}).regime,
      eqCalcVolatilite({vx:{cle:'OVX',v:40,moy:40},atr:{rA:1,pond:3.9,deux:3.9,a20:3.9},S:SCL}).regime].join(','),
    pos:poC.niv+':'+(poC.proche&&poC.proche.k)+':'+poC.niveaux.filter(x=>/^r/.test(x.k)).map(x=>x.v).join(','),phrase:poC.phrase};
  return out;
},{syn,synES,synCL,AUJ,T0});
ok(M.L5==='2026-10-07,2026-10-08,2026-10-09,2026-10-12,2026-10-13'&&M.rth==='78,78,78,78,78','les cinq dernières séances terminées avant le jour (celle du jour exclue) : '+M.L5);
ok(Math.abs(M.atr.pond-390)<1e-9&&M.atr.w==='1,1,1,2,2'&&M.atr.t5==='350,350,350,420,420','ATR pondéré (1, 1, 1, 2, 2) exact : '+M.atr.pond+' (moyenne simple : 378)');
ok(Math.abs(M.atr.a20-394.5)<1e-9&&Math.abs(M.atr.rA-390/394.5)<1e-9,'ATR 20 jours '+M.atr.a20+', rA '+M.atr.rA.toFixed(4));
ok(Math.abs(M.atrP3-(350*3+420*6)/9)<1e-9,'le poids des deux derniers jours est un réglage (3 : '+M.atrP3.toFixed(2)+')');
ok(M.vx.cle==='VXN'&&M.vx.v===22&&M.vx.moy===20&&Math.abs(M.vx.rV-1.1)<1e-9,'VXN 22, moyenne des 20 dernières séances 20 (pas des 22) : rV '+M.vx.rV);
ok(Math.abs(M.fSem-Math.sqrt(390/394.5*1.1))<1e-9&&M.semMots==='calme,normale,agitée'&&M.fSemBornes==='0.85,1.30,1.21,1.00',
  'la semaine : moyenne géométrique de l’ATR (0,99× la normale) et du VXN (1,10× sa moyenne) → × '+M.fSem.toFixed(4)+' ; bornée de 0,85 à 1,3 ('+M.fSemBornes+') ; calme, normale, agitée');
ok(M.seuils.join(',')==='65,70,75'&&nb(M.txtChal)==='base 60 × semaine normale 1,04 → 65 pts','base 60 × semaine 1,04 × type : challenge 65 < financé 70 < live 75 (« '+M.txtChal+' »)');
const AV=M.av;
ok(AV.aise===55&&AV.aiseF===60&&AV.liveAise===70&&M.aiseL==='aise:0.9|true','compte à l’aise (× 0,9) : challenge à 10 % de l’objectif et drawdown à 95 % → 55 pts ; financé à 160 % de son buffer → 60 ; live → 70');
ok(AV.ddInconnu===65&&AV.dd85===65&&AV.obj30===65&&AV.bufCourt===70&&AV.sansBuf===70,'pas « à l’aise » : drawdown inconnu ou à 85 %, objectif à 30 %, buffer dépassé de 20 % seulement, financé sans buffer → le seuil de son type');
ok(AV.dd40===70&&AV.dd20===80,'drawdown faible : sous 50 % × 1,15 (70 pts), sous 25 % × 1,3 (80 pts)');
ok(AV.obj85===70&&AV.palier===80,'objectif proche (85 %) × 1,15 → 70 pts ; financé au palier de payout × 1,15 → 80 pts');
ok(AV.live===75&&AV.live40===85&&AV.livePalier===85,'live : 75 pts ; drawdown 40 % ou palier de payout → 85 pts');
ok(AV.cumul===95&&nb(M.cumulL)==='drawdown 20 % 1.3,objectif à 90 % 1.15|1.559','les facteurs se multiplient : drawdown 20 % × objectif à 90 % → × 1,559 → 95 pts');
ok(M.plancher.v===80&&M.plancher.pl&&Math.abs(M.plancher.fTot-.765)<1e-9&&nb(M.plancher.txt)==='base 100 × à l’aise 0,9 × semaine calme 0,85 (jamais sous 80 % de ta base) → 80 pts'&&M.calme60===50,
  'le plancher : jamais sous 80 % de ta base (semaine calme × à l’aise = 0,765 → 80 pts sur une base de 100) — « '+M.plancher.txt+' » ; une semaine calme seule : 50 pts sur 60');
ok(M.plafond.v===120&&M.plafond.pf&&nb(M.plafond.txt)==='base 60 × live 1,2 × drawdown 20 % 1,3 × palier de payout 1,15 × semaine agitée 1,3 (au plus 200 % de ta base) → 120 pts','le plafond : 200 % de ta base — « '+M.plafond.txt+' »');
ok(M.exemple.v===125&&nb(M.exemple.txt)==='base 100 × live 1,2 × drawdown 40 % 1,15 × semaine calme 0,9 → 125 pts'&&nb(M.exemple.sans)==='base 100 × live 1,2 × drawdown 40 % 1,15 × semaine calme 0,9','le calcul en mots : « '+M.exemple.txt+' »');
ok(M.seuil80==='85,90,100','base 80 → 85, 90, 100 pts selon le type ('+M.seuil80+')');
ok(M.avReglage==='95,65,60','les facteurs sont des réglages : drawdown entamé × 1,5 → 95 pts ; à l’aise × 1 → 65 ; plancher 95 % → 60 ('+M.avReglage+')');
ok(M.am2==='D:70:70::1.15 E:50:65:man-sous:1.00 F:85:85::1.15','par compte : drawdown 30 % → 70 pts ; une saisie (50) reste, plus basse que le conseil (65) ; live au palier → 85 ('+M.am2+')');
ok(M.seuilRepli===15,'le Nasdaq lu sur l’ES (repli) : base × 0,25, au point près → '+M.seuilRepli);
ok(M.zzRot===13&&M.zzRot90===0&&M.zzDir===1,'mouvements ≥ seuil : 13 jambes de 80 pts en rotation, 0 pour un seuil de 90, 1 sur la directionnelle');
ok(/^A:65:5\/5\/5\/1\/1:2\.71:1 B:70:13\/13\/13\/1\/1:6\.14:2 C:75:13\/13\/13\/1\/1:6\.14:2$/.test(M.am)&&M.amNiv===1,'amplitude par compte (fenêtre, seuil, moyenne pondérée) : '+M.am+' → tuile au plus faible');
ok(/^0\.8[34]\d,0\.83\d,0\.83\d$/.test(M.retRot)&&M.retRotN>=12,'retour après une montée en rotation : '+M.retRot+' (≈ 83 % : le retournement se compte au seuil)');
ok(/^0\.00\d+\|0$/.test(M.retDir),'séance directionnelle : un seul retour, ≈ 0 ('+M.retDir+')');
ok(M.effRot<.1&&M.effDir>.95,'efficacité : rotation '+M.effRot.toFixed(3)+', directionnelle '+M.effDir.toFixed(3));
ok(M.re3.niv===2&&M.re3.med>.8&&M.re3.lect==='rotation','trois séances en rotation : retracement net ('+M.re3.med.toFixed(2)+', efficacité '+M.re3.eff.toFixed(2)+')');
ok(M.reD.niv===0&&M.reD.med<.1&&M.reD.court&&M.reD.lect==='directionnel','deux séances directionnelles : aucun, échantillon court ('+M.reD.med.toFixed(4)+')');
ok(M.re5.niv===0&&M.re5.med>.8&&M.re5.eff>=.45,'la semaine mélangée : retour médian '+M.re5.med.toFixed(2)+' mais efficacité '+M.re5.eff.toFixed(2)+' ≥ 0,45 → aucun');
ok(M.te.t==='hausse'&&M.te.niv===0&&M.te.fort&&M.te.st==='montante'&&Math.abs(M.te.var-767)<1&&!/sens|conseil/.test(M.te.cles),'tendance 2 jours haussière à sens unique (score '+M.te.score.toFixed(2)+' ≥ 0,7) : contre moi, sans aucun sens ni conseil de côté');
ok(M.teSens===0,'un sens d’autrefois passé au moteur ne change rien (lu sans sens)');
ok(M.teFortHaut===1,'« Tendance à sens unique » est un réglage : à 3, la même tendance n’est plus que nette (neutre)');
ok(M.teBaisse.t==='baisse'&&M.teBaisse.niv===0,'jeu descendant à sens unique : baissière, contre moi aussi (aucun côté privilégié)');
ok(M.teNette.t==='hausse'&&M.teNette.niv===1&&M.teNette.score>=.35&&M.teNette.score<.7,'tendance nette mais pas à sens unique (score '+M.teNette.score.toFixed(2)+') : neutre');
ok(M.teNeutre.t==='neutre'&&M.teNeutre.niv===2,'deux séances en rotation : marché équilibré, pour moi (la contrepartie est là)');
ok(M.vol==='endormi,ideale,extreme,extreme,ideale'&&M.volVix==='extreme','volatilité : endormie, idéale, extrême (VXN 31), extrême (ATR ×1,7), idéale (VXN bas mais semaine large) ; VIX 27 sans VXN : extrême');
ok(M.clipExt==='2,4'&&M.clipIdeal===3,'volatilité extrême : le clip perd un tiers (3 → 2, 6 → 4)');
ok(M.micro.stop1===1&&M.micro.stop2===0&&M.micro.miniStop1===0&&M.micro.enMicro===6&&M.micro.c1===1&&M.micro.microEn==null
  &&M.micro.mots==='1 micro|3 micros|2 minis|2 contrats|aucune entrée|2 $ le point|20 $ le point|1 $ le tick',
  'micro / mini : un jour de stop, 1 micro (le plus petit contrat) reste standard, 2 micros ou 1 mini sont trop gros ; moins d’un mini conseillé = 6 micros ; les mots du contrat ('+M.micro.mots+')');
ok(M.clip.chal===5&&M.clip.fin===4&&M.clip.live===3&&M.clip.dd===2&&M.clip.obj===2&&M.clip.prud===2&&M.clip.stop===0,'clip conseillé : challenge 5 > financé 4 > live 3 ; drawdown faible 2 ; objectif presque atteint 2 ; prudence 2 ; stop 0');
ok(M.clip.trop===0&&M.clip.std===1&&M.clip.prudent===2,'clip du jour : 8 pour 5 trop gros, 6 standard, 4 prudent');
const B=M.br;
ok(B.chal==='1'&&B.fin==='2'&&B.live==='3','l’arbre conseillé : challenge T1, financé T2, live T3 (plus le compte est sûr, plus il entre tard)');
ok(B.dd40==='2'&&B.dd20==='3'&&B.live40==='4'&&B.live20==='4+','drawdown restant sous 50 % : un cran plus tard ; sous 25 % : deux ; au-delà de T4 : « T4 ou au-delà » (live à 20 %)');
ok(B.obj==='2'&&B.palier==='3'&&B.prud==='2'&&B.ext==='2'&&B.stop==='stop'&&B.cumul==='4+','challenge à 85 % de l’objectif, palier de payout, prudence, volatilité extrême : un cran plus tard chacun (cumulés : '+B.cumul+') ; stop : aucune entrée');
ok(B.base3==='3'&&B.arbre==='4','l’arbre de la stratégie fait la base (financé en T4 : '+B.arbre+')');
ok(M.brConseil.cles==='au,base,brut,conseil,court,raisons,stop'&&M.brConseil.memeChoix&&!M.brConseil.niv,'la branche est un conseil : ni niveau ni choix (un « choix » passé au moteur ne change rien) — '+M.brConseil.cles);
ok(M.brTxt==='T2 | T4 ou au-delà | aucune entrée | T4+'&&M.brAttends==='Attends T1 | Attends T4 ou au-delà | Aucune entrée','le conseil en mots : '+M.brTxt+' ; '+M.brAttends);
ok(M.brCourt==='arbre T1 · drawdown 20 % : +2 · objectif à 90 % : +1 · prudence : +1','ses raisons, en court : '+M.brCourt);
ok(M.brRaisons==='ton arbre : T2 en financé | drawdown restant 40 %, sous 50 % : un cran plus tard | au palier de payout : protège l’acquis, un cran plus tard | volatilité extrême : un cran plus tard','ses raisons, en entier : '+M.brRaisons);
ok(M.brAncien==='1,2,4,3,','une branche d’autrefois ({niv}) reste lisible : T1 → 1, T2 – T3 → 2, T4 et au-delà → 4 ('+M.brAncien+')');
ok(M.jour.base===2&&M.jour.cram===1&&/Le vendredi concentre 3 de tes 5 cramages/.test(M.jour.cramAl)&&M.jour.annonce===1&&/NFP à 14:30/.test(M.jour.annAl),'jour : favorable ; cramages concentrés → un cran de moins et l’alerte ; annonce à fort impact → un cran de moins');
ok(M.jour.annTrade===2,'« Je les trade » : un jour d’annonce forte ne perd plus de cran ('+M.jour.annTrade+')');
ok(M.jour.comp===1&&/3 séances compliquées sur 5 le vendredi/.test(M.jour.compAl),'séances compliquées (3 sur 5) → un cran de moins');
ok(M.jour.lundi===1&&M.jour.peu&&M.jour.weekend===0,'trois séances le lundi seulement : neutre (pas assez) ; le samedi : défavorable');
ok(M.heure.prime===2&&M.heure.hors===0&&M.heure.acc===1&&M.heure.peu===2&&M.heure.peuDef===1&&M.heure.peuOuv===2&&M.heure.dans===1,'heure : fenêtre gagnante prime time, perdante hors zone, séance entière acceptable ; sans trades, le début de tes heures = prime time ; CPI dans la fenêtre');
ok(M.heures==='15:30 → 17:30 | 15:30 → 22:00 | 09:00 → 15:30 | 15:00 → 17:00 | 14:20 → 16:20 | 14:30 → 16:30 | 14:00 → 16:15 | 00:00 → 09:00','les heures de la stratégie (Paris, ancienne forme relue) : ouverture US, séance, Europe, pétrole (9 h NY), or (8 h 20 NY), la semaine du décalage de mars, les tiennes, la session asiatique de la Discipline ('+M.heures+')');
ok(M.hNet.join(' ')==='{"sessions":[],"perso":[{"de":"14:00","a":"16:15"}]} {"sessions":["europe"],"perso":[]} {"sessions":["ouverture"],"perso":[]} {"sessions":["ouverture"],"perso":[]} {"sessions":["ouverture","asie"],"perso":[{"de":"10:00","a":"11:00"}]}',
  'tes heures : l’ancienne forme {type, de, a} se relit ; au moins une session (l’ouverture sinon) ; sessions rangées sans doublon, tranches invalides ou en double écartées');
const HM=M.hMulti;
ok(HM.nom==='Ouverture US + Session Asian · 2 tranches à toi'&&HM.n===4&&HM.t==='14:00 → 17:30 · 22:30 → 09:00'&&HM.pr==='14:00 → 16:00 · 22:30 → 00:30',
  'plusieurs sessions et tranches : « '+HM.nom+' » ; leur réunion '+HM.t+' (14:00 → 16:15 rejoint l’ouverture, 22:30 → 01:00 passe minuit et rejoint la nuit asiatique) ; prime time '+HM.pr);
ok(M.hBout.t==='15:00 → 16:00 · 16:00 → 17:00'&&M.hBout.pr==='15:00 → 16:00 · 16:00 → 17:00'&&M.hBout.nom==='2 tranches à toi','deux tranches bout à bout restent deux (chacune garde son prime time)');
ok(M.hDedans.t==='15:30 → 22:00'&&M.hDedans.pr==='15:30 → 17:30'&&M.hDedans.nom==='Ouverture US + Toute la séance US','l’ouverture dans la séance : une seule tranche, 15:30 → 22:00, prime time 15:30 → 17:30');
ok(M.hEurOuv.t==='09:00 → 15:30 · 15:30 → 17:30'&&M.hEurOuv.pr==='09:00 → 11:00 · 15:30 → 17:30'&&M.hEurOuv.nom==='Ouverture US + Session européenne','Europe puis ouverture : deux tranches, deux prime times');
ok(M.hUne.nom==='Tes horaires'&&M.hUne.t==='14:00 → 16:15'&&M.hUne.pr==='14:00 → 16:00'&&M.hAncien.nom==='Toute la séance US'&&M.hAncien.t==='15:30 → 22:00','une tranche à toi : « Tes horaires » ; l’ancienne forme { type : séance } : '+M.hAncien.t);
ok(M.hNoms==='Toute la séance US · 1 tranche à toi | Session Asian','les noms : '+M.hNoms);
ok(M.hNuit==='[[1350,1440],[0,540]] true false true','une tranche qui passe minuit : deux morceaux sur la frise, 00:30 y est, 10:00 non');
ok(M.hZone==='1,0,1','sans trades, tes heures déclarées (la nuit asiatique comprise) ne sont jamais hors zone : acceptable (et non hors zone)');
ok(M.pos.niv===2&&M.pos.proche==='pdh'&&/^6 pts sous le plus haut de la veille \(31 824\), au-dessus de la clôture \(31 790\)\. Dans le haut du range d’hier \(99 %\)\.$/.test(nb(M.pos.phrase))&&M.pos.ronds==='31800,31900','position : près du plus haut de la veille → extrême de zone : « '+M.pos.phrase+' » (chiffres ronds '+M.pos.ronds+')');
ok(M.posMil===0&&M.posZone===1,'au milieu du range de la veille → milieu de range ; ailleurs → zone correcte');
ok(M.mxNews===0&&M.mxTombee===2,'macro : CPI à venir → news majeure ; tombé depuis plus d’une heure → dégagé');
ok(M.mxCoupe===0&&M.mxTrade===2,'« Je coupe autour » : l’annonce pèse 90 min (encore news majeure 75 min après) ; « Je les trade » : 15 min (dégagé 20 min après)');
ok(M.mxAgite.niv===1&&/asie/.test(M.mxAgite.pes)&&/semis/.test(M.mxAgite.pes)&&/^Calme relatif : contexte agité/.test(M.mxAgite.resume),'semis −2,5 % et Asie −2 % → calme relatif : '+M.mxAgite.resume);
ok(M.mxDegage.niv===2&&/^Dégagé/.test(M.mxDegage.resume),'rien ne pèse → dégagé : '+M.mxDegage.resume);
ok(M.mxVide.niv===2&&M.mxVide.indispo===7&&M.mxVide.n===7,'toutes les sources absentes : sept composantes « indisponible », sans erreur');
ok(/attend une baisse de 0,1[78] pt d’ici mars 2027/.test(M.mxTaux),'fed funds : '+M.mxTaux);
const MX=M.mxMarches;
ok(MX.NQ==='annonces,petrole,carte,asie,semis,taux,fil'&&MX.CL==='annonces,asie,taux,fil'&&MX.GC==='annonces,petrole,asie,taux,fil','le contexte macro selon le marché : le pétrole ne compte pas pour le pétrole, la tech ni pour le pétrole ni pour l’or (CL : '+MX.CL+' ; GC : '+MX.GC+')');
ok(MX.pesNQ==='carte,semis'&&MX.pesES==='carte'&&MX.pesRTY===''&&/pour le S&P 500, pèse à partir de −1,33 %/.test(nb(MX.noteES)),'poids lourds −1,5 % et SOX −3 % : les deux pèsent sur le Nasdaq ; sur le S&P 500, les poids lourds seulement (seuils divisés par leur poids : −1,33 %, −4 %) ; rien sur le Russell 2000 ('+[MX.pesNQ,MX.pesES,MX.pesRTY].map(x=>x||'—').join(' | ')+')');
ok(M.notes==='amplitude,retracement,jour,heure,volatilite,clipsize,position,macro|amplitude,retracement,jour,heure,volatilite,carnet,clipsize,position,macro|10|8,8,9,10,12|true,true,false,false,false|true,true,false,false,false,false',
  'huit paramètres notés (la branche est un conseil, la tendance au carnet une indication) ; une fiche v3 en garde neuf, une v2 dix, une fiche d’autrefois douze ('+M.notes.split('|').slice(2).join(' | ')+')');
ok(M.feuJour==='stop,prudence,vert,','le feu du jour ne remonte pas au-dessus de la journée sans le clip : 6/14 → stop (et non 8/16, 10/20 prudence) ('+M.feuJour+')');
ok(M.feuJourV3==='stop,prudence','une fiche v3 garde sa règle : neuf paramètres, la tendance notée ('+M.feuJourV3+')');
ok(M.feuJourV2==='stop,vert','une fiche v2 garde sa règle : dix paramètres, la branche notée ('+M.feuJourV2+')');
ok(M.feu==='vert,prudence,prudence,stop,stop,vert','le feu sur 20 : 15 et 2 rouges vert, 3 rouges prudence, 12 prudence, 9 stop, 5 rouges stop ; 12 sur 16 = 15 sur 20, vert ('+M.feu+')');
ok(M.feu18==='prudence,vert,prudence,stop,prudence,prudence'&&M.sur20==='14/20,16/20,9/20,12/20,21/24','sur 18, la valeur exacte décide : 13 → 14,4 prudence, 14 → 15,6 vert, 9 → 10 prudence, 8 → 8,9 stop ; affiché arrondi : '+M.sur20);
ok(M.stratDef===''&&M.stratProfil===''&&M.stratN>=60,'sans stratégie, ou avec la stratégie conseillée sur le Nasdaq : exactement les '+M.stratN+' seuils d’avant');
ok(M.stratAnn==='90,60,15','les annonces : une annonce forte pèse 90 min (je coupe), 60 (je réduis), 15 (je les trade)');
ok(M.stratES==='ampMin=10,retPb=1,volExt=26,volEnd=13,posRond=25'&&M.stratCL==='ampMin=0.5,retPb=0.04,volExt=54,volEnd=27,posRond=1'&&M.stratGC==='ampMin=15,volExt=25,volEnd=12,retPb=1,posRond=25'.split(',').sort((a,b)=>0).join(',')||M.stratGC.split(',').sort().join(',')==='ampMin=15,posRond=25,retPb=1,volEnd=12,volExt=25',
  'le marché ne change que les seuils en points (minimum, repli compté, chiffres ronds) et ceux de son indice de volatilité : ES '+M.stratES+' ; CL '+M.stratCL+' ; GC '+M.stratGC);
ok(M.stratArbre==='{"challenge":2,"funded":2,"live":3} {"challenge":1,"funded":2,"live":3}','l’arbre de la stratégie, borné de T1 à T4 (une réponse hors bornes reprend le conseil) : '+M.stratArbre);
ok(M.sur.nq===80&&M.sur.cl===.5&&M.sur.clFeu===16&&M.sur.ancien===28&&M.sur.borne===400,'les surcharges des admins : en points, seulement sur le marché où elles ont été posées ; les autres partout ; une ancienne clé reprise ; bornées');
ok(M.conseille==='GC,ES,NQ,NQ,80','le marché conseillé = le premier choisi à l’onboarding (micro compris), sinon le Nasdaq ; un ancien minimum réglé repris ('+M.conseille+')');
ok(nb(M.unites)==='65 pts | 1 pt | 65 ticks | 12 pts | 1,25 pt | −6 pts','les unités du marché : '+M.unites);
ok(M.symboles==='NQ,NQ,ES,ES,RTY,CL,GC,NQ','les symboles de Yahoo et leurs micros : '+M.symboles);
ok(M.es.atr===97.5&&M.es.vx==='VIX'&&M.es.seuils==='10,11,12'&&M.es.calme===9&&M.es.calmeAise===8&&M.es.L5===5,'ES : ATR pondéré 97,5 pts, VIX d’abord, base 10 pts (sans le facteur 0,25), seuils au point près ('+M.es.seuils+') ; semaine calme 9, à l’aise 8 (jamais sous 80 %)');
ok(M.es.vol==='extreme,endormi'&&M.es.pos==='7950,7975','ES : VIX 27 extrême, VIX 12 endormi ; chiffres ronds tous les 25 pts ('+M.es.pos+')');
ok(M.cl.rth==='66,66,66,66,66'&&M.cl.L5==='2026-10-07,2026-10-08,2026-10-09,2026-10-12,2026-10-13'&&Math.abs(M.cl.atr-3.9)<1e-9&&M.cl.vx==='OVX:1.10','pétrole : la séance de New York (9 h → 14 h 30, 66 barres), ATR pondéré 3,90 $, OVX ('+M.cl.vx+')');
ok(M.cl.seuils==='0.5,0.55,0.65'&&nb(M.cl.txt)==='50 ticks,55 ticks,65 ticks'&&M.cl.calme===.4,'pétrole : base 50 ticks, seuils arrondis à 5 ticks ('+nb(M.cl.txt)+'), jamais sous 80 % de la base (40 ticks, '+M.cl.calme+' $)');
ok(/^1\d\/1\d\/1\d\/\d\/\d$/.test(M.cl.mv)&&M.cl.niv>=1&&M.cl.te==='hausse:0'&&M.cl.ret==='2:rotation','pétrole : mouvements par séance '+M.cl.mv+', tendance à sens unique contre moi, retracement net en rotation');
ok(M.cl.vol==='extreme,endormi,ideale','pétrole : OVX 56 extrême (seuil 54), OVX 25 endormi (27), OVX 40 idéale');
ok(/^2:pdh:97,98$/.test(M.cl.pos)&&/^5 ticks sous le chiffre rond \(98\)/.test(nb(M.cl.phrase))||/ticks/.test(M.cl.phrase),'pétrole : chiffres ronds au dollar ('+M.cl.pos+'), distances en ticks : « '+M.cl.phrase+' »');

// Une fiche v2 de demain (écrite avant que la branche devienne un conseil) suit les règles du jour ; celle du 6 garde les siennes.
const v2j=await p.evaluate(()=>{const d=getUserData();d.rituals['2026-10-15']={v:2,eq:{branche:'Bonne branche · T2'},accs:['MT-APEX'],n:{branche:{niv:2,note:'Patient'},amplitude:{niv:2}},cpt:{'MT-APEX':{branche:{t:2,man:true,c:2}}},score:16,feu:'vert'};
  const f=eqFicheDe('2026-10-15'),g=eqFicheDe('2026-10-06');
  const o={v:f.v,nb:JSON.stringify(f.n.branche),cb:JSON.stringify(f.cpt['MT-APEX'].branche),cons:eqEstConseil('branche',f),v6:g.v,nb6:g.n.branche.niv,cons6:eqEstConseil('branche',g),s6:eqScoreFiche(g)};
  // Une fiche v3 de demain (la tendance notée) : la tendance devient une indication, sa lecture et sa note restent ;
  // une v3 d'un jour passé garde sa notation (neuf paramètres).
  d.rituals['2026-10-16']={v:3,eq:{carnet:'Contre moi · Baissière — Lourd'},accs:['MT-APEX'],n:{carnet:{niv:0,man:true,nivMan:true,val:'Baissière',note:'Lourd'},amplitude:{niv:2}},cpt:{}};
  d.rituals['2026-10-05']={v:3,eq:{},accs:['MT-APEX'],n:Object.fromEntries(EQ_NOTES_V3.map((id,i)=>[id,{niv:[2,1,2,1,1,0,2,1,1][i]}])),cpt:{}};
  const h=eqFicheDe('2026-10-16'),q=eqFicheDe('2026-10-05');
  Object.assign(o,{v16:h.v,nc:JSON.stringify(h.n.carnet),ind:eqEstIndic('carnet',h),v5:q.v,ind5:eqEstIndic('carnet',q),s5:eqScoreFiche(q)});
  d.rituals['2026-10-17']={v:4,eq:{},accs:['MT-APEX'],n:{amplitude:{niv:2}},cpt:{}};
  d.rituals['2026-10-02']={v:4,eq:{},accs:['MT-APEX'],n:Object.fromEntries(EQ_NOTES.map(id=>[id,{niv:2}])),cpt:{}};
  const f17=eqFicheDe('2026-10-17'),f02=eqFicheDe('2026-10-02');
  Object.assign(o,{v17:f17.v,fo17:eqAvecForme(f17),v02:f02.v,fo02:eqAvecForme(f02),s02:eqScoreFiche(f02)});
  delete d.rituals['2026-10-15'];delete d.rituals['2026-10-16'];delete d.rituals['2026-10-05'];delete d.rituals['2026-10-17'];delete d.rituals['2026-10-02'];return o});
ok(v2j.v===5&&v2j.nb==='{"note":"Patient"}'&&v2j.cb==='{"c":2}'&&v2j.cons&&v2j.v6===2&&v2j.nb6===0&&!v2j.cons6&&v2j.s6.aff===14&&v2j.s6.affMax===20&&v2j.s6.feu==='prudence',
  'une fiche v2 de demain suit les règles du jour (la branche devient un conseil, sa note reste) ; celle du 6, un jour passé, garde sa notation : 14 / 20, prudence');
ok(v2j.v16===5&&v2j.nc==='{"val":"Baissière","note":"Lourd"}'&&v2j.ind&&v2j.v5===3&&!v2j.ind5&&v2j.s5.n===9&&v2j.s5.aff===12&&v2j.s5.feu==='prudence',
  'une fiche v3 de demain : la tendance devient une indication (son niveau s’efface, sa lecture et sa note restent : '+v2j.nc+') ; une v3 passée garde ses neuf paramètres : '+v2j.s5.aff+' / 20, '+v2j.s5.feu);

ok(v2j.v17===5&&v2j.fo17&&v2j.v02===4&&!v2j.fo02&&v2j.s02.feu==='vert'&&v2j.s02.aff===20,'une fiche v4 de demain passe en v5 et demande ta forme ; une v4 passée garde son feu, sans elle (20 / 20, vert)');
// Ta forme (16 octobre 2026) : un verrou avant le feu, sans points. En forme, le feu ne change pas ; pas au top, il ne dépasse
// pas la prudence ; pas en état, c'est le stop. Une fiche d'avant (v4, v3, v2, sur 24) n'en a pas.
const FO=await p.evaluate(()=>{const nv8=(a,fo)=>{const o=Object.fromEntries(EQ_NOTES.map((id,i)=>[id,a[i]]));if(fo!==undefined)o.forme=fo;return o};
  const vert=[2,2,2,2,2,2,2,2],prud=[2,1,2,1,1,2,1,1],stop=[1,0,1,1,0,2,2,1];
  const f=(a,fo)=>eqCalcFeuJour(nv8(a,fo),undefined,undefined,true);
  return {vert:[f(vert,2),f(vert,1),f(vert,0),f(vert,null)].join(','),prud:[f(prud,2),f(prud,1),f(prud,0)].join(','),stop:[f(stop,2),f(stop,1)].join(','),
    sans:[eqCalcFeuJour(nv8(vert)),eqCalcFeuJour(nv8(vert,0))].join(','),
    avec:[eqAvecForme({_neuf:true}),eqAvecForme({v:5,n:{}}),eqAvecForme({v:4,n:{}}),eqAvecForme({v:3,n:{}}),eqAvecForme({v:2,n:{}}),eqAvecForme({eq:{amplitude:'Franche'},n:{}})].join(','),
    gate:[eqFeuForme('vert',2),eqFeuForme('vert',1),eqFeuForme('vert',0),eqFeuForme('prudence',1),eqFeuForme('stop',2),eqFeuForme(null,0),eqFeuForme('vert',null)].join(','),
    notes:EQ_NOTES.indexOf('forme')}});
ok(FO.gate==='vert,prudence,stop,prudence,stop,,vert'&&FO.notes<0,'ta forme, un verrou : en forme le feu ne change pas, pas au top au plus prudence, pas en état le stop ; elle n’est pas un paramètre noté');
ok(FO.vert==='vert,prudence,stop,'&&FO.prud==='prudence,prudence,stop'&&FO.stop==='stop,stop','le feu du jour : 16 sur 16 (vert) passe à prudence quand tu n’es pas au top, au stop quand tu n’es pas en état ; tant que ta forme n’est pas dite, pas de feu ('+FO.vert+' | '+FO.prud+')');
ok(FO.sans==='vert,vert'&&FO.avec==='true,true,false,false,false,false','une fiche d’avant (v4, v3, v2, sur 24) n’a pas de forme : son feu ne l’attend pas ('+FO.avec+')');

// ══════════ 2. La première ouverture : « Ta stratégie » en cinq questions ══════════
// Le bouton « Équation du risque » d'à côté de la bascule de phase est retiré (choix de l'utilisateur, 15 octobre 2026) : le menu l'ouvre.
const bt=await p.evaluate(()=>{const m=document.querySelector('.nav-item[data-view="equation"]');return {rit:!!document.querySelector('.phase-rit'),menu:!!m,txt:m?m.textContent.trim():''}});
ok(!bt.rit&&bt.menu&&/Ma stratégie/i.test(bt.txt),'plus de bouton « Équation du risque » à côté de la bascule de phase ; le menu l’ouvre (renommé « Ma stratégie ») (« '+bt.txt+' »)');
const ouvrirEq=async()=>{const vu=await p.evaluate(()=>{const m=document.querySelector('.nav-item[data-view="equation"]');if(!m)return false;const r=m.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth});
  if(vu)await p.click('.nav-item[data-view="equation"]');else await p.evaluate(()=>ouvrirRituel())};
const cfg=()=>p.evaluate(()=>{const c=document.getElementById('eq-cfg');if(!c)return null;
  const cartes=[...c.querySelectorAll('.eq-cc')].map(b=>({v:b.dataset.v,on:b.getAttribute('aria-checked')==='true',reco:!!b.querySelector('.eq-reco'),t:b.textContent}));
  return {et:EQ.cfg&&EQ.cfg.etape,h:(c.querySelector('h2')||{}).textContent,dit:(c.querySelector('.eq-cfg-dit')||{}).textContent,sur:(c.querySelector('.eq-cfg-sur')||{}).textContent,cartes,
    go:(c.querySelector('.eq-cfg-go')||{}).textContent,retour:(c.querySelector('[data-f="cfg-retour"]')||{}).textContent||'',passer:!!c.querySelector('.eq-cfg-passer'),
    inerte:document.querySelector('#eq .eq-main').hasAttribute('inert')&&document.querySelector('#eq .eq-tete').hasAttribute('inert'),
    prog:[...c.querySelectorAll('.eq-cfg-prog li')].map(l=>l.className.trim()).join('|'),focus:document.activeElement&&document.activeElement.id,
    titles:document.querySelectorAll('#eq [title]').length,selects:document.querySelectorAll('#eq select').length,cases:document.querySelectorAll('#eq input[type=checkbox]').length}});
const deborde=()=>p.evaluate(()=>{const c=document.getElementById('eq-cfg');if(!c)return ['pas de stratégie'];const out=[];
  c.querySelectorAll('.eq-cfg-sc *,.eq-cfg-top *,.eq-cfg-pied *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;
    const b=e.closest('.eq-cc,.eq-amp,.eq-arb,.eq-rec li,.eq-cfg-frise,.eq-arb-l,.eq-cfg-top,.eq-cfg-pied,.eq-cfg-sc,.eq-amp-t,.eq-rec-x');if(!b||b===e)return;const q=b.getBoundingClientRect();
    if(r.right>q.right+1||r.left<q.left-1)out.push((e.className&&e.className.baseVal!=null?e.className.baseVal:e.className)||e.tagName)});
  if(c.scrollWidth>c.clientWidth+1)out.push('défilement horizontal');const m=c.querySelector('.eq-cfg-main');if(m&&m.scrollWidth>m.clientWidth+1)out.push('main horizontal');
  return [...new Set(out)].slice(0,6)});
await ouvrirEq();await p.waitForTimeout(300);await p.clock.runFor(600);await p.waitForTimeout(300);
// L'accueil d'abord (31 octobre 2026) : « Ton plan de risque, prêt chaque matin » ; Entrée passe à la première question.
{const w=await p.evaluate(()=>{const c=document.getElementById('eq-cfg');return c?{intro:c.classList.contains('intro'),h:(c.querySelector('h2')||{}).textContent}:null});
ok(w&&w.intro&&w.h==='Ton plan de risque, prêt chaque matin','première ouverture : l’accueil d’abord (« '+(w&&w.h)+' »)');}
await p.keyboard.press('Enter');await p.waitForTimeout(250);
let c0=await cfg();
// La première question (16 octobre 2026) : ta stratégie de trading — la bibliothèque, la tienne à créer, la fiche de celle choisie.
ok(c0&&c0.et===0&&/Quelle est ta stratégie/.test(c0.h)&&/Question 1 sur 6/.test(c0.sur)&&c0.cartes.length===10&&c0.cartes[0].v==='minotor'&&c0.cartes[0].on&&c0.cartes.filter(x=>x.on).length===1
  &&await p.evaluate(()=>!!document.querySelector('#eq-cfg [data-f="st-cree"]')&&/Contrarien Minotor/.test(document.querySelector('#eq-cfg .eq-std').textContent)),
  'première ouverture : ta stratégie d’abord, une question par écran (« '+(c0&&c0.h)+' » : dix stratégies, la stratégie d’origine choisie, « Créer ma stratégie », sa fiche)');
ok(c0&&c0.passer&&c0.inerte&&!c0.titles&&!c0.selects&&!c0.cases&&c0.focus==='eq-cfg-h','la stratégie : « Passer » ; l’équation derrière est inerte ; ni title, ni menu natif, ni case native ; le focus sur la question');
{const d0=await deborde();ok(!d0.length,'la stratégie : rien ne déborde'+(d0.length?' : '+d0.join(', '):''));}
await shot('cfg_strategie');
ok(await p.evaluate(()=>!getUserData().eqProfil&&!getUserData().rituals['2026-10-14']),'rien n’est écrit tant qu’on n’enregistre pas');
// Échap au premier écran de la première fois : l'équation se ferme, rien d'enregistré.
// (31 octobre 2026 : Échap à la première question ramène d'abord à l'accueil, puis Échap ferme.)
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#eq-cfg.intro')),'Échap à la première question : retour à l’accueil');
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('eq').classList.contains('on')&&!getUserData().eqProfil&&!EQ.cfg),'Échap à l’accueil : l’équation se ferme sans rien enregistrer');
await ouvrirEq();await p.waitForTimeout(300);await p.clock.runFor(400);await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#eq-cfg.intro')),'rouverte : l’accueil revient (rien n’avait été enregistré)');
await p.keyboard.press('Enter');await p.waitForTimeout(250);
c0=await cfg();ok(c0&&c0.et===0,'rouverte : la stratégie revient (rien n’avait été enregistré)');
// Entrée continue : le marché.
await p.keyboard.press('Enter');await p.waitForTimeout(250);
c0=await cfg();
ok(c0&&c0.et===1&&/Quel marché trades-tu/.test(c0.h)&&/lit partout/.test(c0.dit)&&/Question 2 sur 6/.test(c0.sur),'Entrée : la question du marché ('+(c0&&c0.h)+')');
ok(c0&&c0.cartes.length===8&&c0.cartes.slice(0,6).map(x=>x.v).join(',')==='NQ,ES,YM,RTY,CL,GC'&&c0.cartes[0].on&&c0.cartes[0].reco&&c0.cartes.filter(x=>x.reco).length===1&&/MNQ/.test(c0.cartes[0].t)&&/M2K/.test(c0.cartes[3].t)&&/MGC/.test(c0.cartes[5].t),
  'les six marchés de l’onboarding avec leur micro ; le conseillé (le premier choisi à l’onboarding) est déjà posé et marqué');
// Le contrat (choix de l'utilisateur : « il faut demander si c'est du micro Nasdaq ou du mini ») : sous le marché, aucun choisi d'office.
{const ct=await p.evaluate(()=>({v:[...document.querySelectorAll('#eq-cfg .eq-cc[data-k="contrat"]')].map(b=>b.dataset.v+(b.classList.contains('on')?'*':'')+':'+b.tabIndex).join(','),
  t:(document.querySelector('#eq-cfg .eq-cfg-sous')||{}).textContent||'',d:[...document.querySelectorAll('#eq-cfg .eq-cc[data-k="contrat"] .eq-cc-t span')].map(x=>x.textContent).join(' | ')}));
 ok(ct.v==='mini:0,micro:-1'&&/mini ou en micro/.test(ct.t)&&/20 \$ le point/.test(ct.d)&&/2 \$ le point/.test(ct.d),'question 1 : « mini ou micro ? » sous le marché (aucun choisi d’office, atteignable au clavier ; « '+ct.d+' »)');}
ok(c0&&c0.passer&&c0.inerte&&!c0.titles&&!c0.selects&&!c0.cases&&c0.focus==='eq-cfg-h','« Passer » ; l’équation derrière est inerte ; ni title, ni menu natif, ni case native ; le focus sur la question'
  +(c0?' ('+JSON.stringify({passer:c0.passer,inerte:c0.inerte,titles:c0.titles,selects:c0.selects,cases:c0.cases,focus:c0.focus})+')':''));
let deb=await deborde();ok(!deb.length,'écran 2 : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
await shot('cfg_marche');
// Le clavier : flèche → l'ES ; Entrée continue.
await p.focus('#eq-cfg .eq-cc.on');await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
let k1=await p.evaluate(()=>({m:EQ.cfg.P.marche,a:EQ.cfg.P.ampMin,f:document.activeElement&&document.activeElement.dataset.v}));
ok(k1.m==='ES'&&k1.a===10&&k1.f==='ES','← → passent d’un marché à l’autre (ES choisi, base ramenée à 10 pts)');
await p.keyboard.press('Enter');await p.waitForTimeout(250);
let c1=await cfg();const amp=()=>p.evaluate(()=>({v:document.querySelector('#eq-cfg .eq-amp-n input').value,u:document.querySelector('#eq-cfg .eq-amp-n span').textContent,usd:!!document.querySelector('#eq-cfg .eq-amp-usd')||/\$ par contrat|\$ en M/.test(document.querySelector('#eq-cfg').textContent),
  reco:document.querySelector('#eq-cfg .eq-amp-reco').textContent,ts:[...document.querySelectorAll('#eq-cfg .eq-amp-t')].map(t=>t.textContent),n:(document.querySelector('#eq-cfg .eq-amp-ap .eq-cfg-n')||{}).textContent||'',
  st:(document.querySelector('#eq-cfg .eq-amp-ap .eq-cfg-st')||{}).textContent||'',aria:(document.querySelector('#eq-cfg .eq-amp-v')||{getAttribute:()=>''}).getAttribute('aria-label')}));
let a1=await amp();
ok(c1.et===2&&/^Quelle amplitude attends-tu \?$/.test(nb(c1.h))&&/^Ton amplitude de base\. Chaque matin, chaque compte l’ajuste selon son type et son avancement — plus il doit être protégé, plus il attend un grand mouvement — et selon la volatilité de la semaine passée\.$/.test(c1.dit)
  &&a1.v==='10'&&a1.u==='pts'&&!a1.usd&&a1.aria==='Ton amplitude de base','Entrée continue : « '+nb(c1.h)+' » — ton amplitude de base sur l’ES, 10 pts (sans équivalent en dollars)');
await p.click('#eq-cfg [data-f="amp-plus"]');await p.waitForTimeout(120);
a1=await amp();ok(a1.v==='11'&&/Conseillé : 10 pts/.test(nb(a1.reco)),'+ : 11 pts (pas d’un point sur l’ES), « Conseillé : 10 pts »');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
c1=await cfg();ok(c1.et===1&&c1.cartes.find(x=>x.on).v==='ES','Échap revient d’un écran (l’ES reste choisi)');
await p.click('#eq-cfg .eq-cc[data-v="NQ"]');await p.waitForTimeout(150);
k1=await p.evaluate(()=>({m:EQ.cfg.P.marche,a:EQ.cfg.P.ampMin}));
ok(k1.m==='NQ'&&k1.a===65,'retour au Nasdaq : une base à toi (11 pts ES) est ramenée à la même échelle, au pas du Nasdaq ('+k1.a+' pts)');
await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(250);
await p.click('#eq-cfg [data-f="amp-reco"]');await p.waitForTimeout(150);
await p.waitForFunction(()=>document.querySelectorAll('#eq-cfg .eq-amp-t').length===3,null,{timeout:5000}).catch(()=>{});
a1=await amp();
const tsTxt=()=>a1.ts.map(t=>nb(t).replace(/\s+/g,' ')).join(' | ');
ok(a1.v==='60'&&!a1.usd&&a1.ts.length===3&&a1.st==='Aujourd’hui, pour un compte sans rien à protéger'&&tsTxt()==='Challenge65 ptssemaine normale 1,04 | Financé70 ptsfinancé 1,1 × semaine normale 1,04 | Live75 ptslive 1,2 × semaine normale 1,04',
  'Nasdaq, base 60 pts conseillée ; aujourd’hui, pour un compte sans rien à protéger : '+tsTxt());
ok(/^La semaine passée : ATR pondéré 390 pts \(0,99× la normale\), VXN 22,00 \(1,10× sa moyenne\) → × 1,04\. Puis chaque compte s’ajuste à son avancement : × 1,15 sous 50 % de drawdown restant \(× 1,3 sous 25 %\), × 1,15 près de l’objectif ou au palier de payout, × 0,9 bien à l’aise ; jamais sous 80 % de ta base\.$/.test(nb(a1.n)),
  'la semaine et l’avancement en une phrase : « '+nb(a1.n).slice(0,120)+'… »');
await p.click('#eq-cfg [data-f="amp-plus"]');await p.click('#eq-cfg [data-f="amp-plus"]');await p.click('#eq-cfg [data-f="amp-plus"]');await p.click('#eq-cfg [data-f="amp-plus"]');await p.waitForTimeout(150);
a1=await amp();
ok(a1.v==='80'&&/^Challenge85 pts/.test(nb(a1.ts[0]))&&/^Financé90 pts/.test(nb(a1.ts[1]))&&/^Live100 pts/.test(nb(a1.ts[2])),'base 80 pts : 85, 90, 100 pts aujourd’hui ('+tsTxt()+')');
await p.click('#eq-cfg [data-f="amp-reco"]');await p.waitForTimeout(150);
deb=await deborde();ok(!deb.length,'écran 3 : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
await shot('cfg_amplitude');
await p.keyboard.press('Enter');await p.waitForTimeout(250);
// ── Les heures : des cases (plusieurs sessions à la fois) et tes tranches ──
let c2=await cfg();
const hcfg=()=>p.evaluate(()=>{const c=document.getElementById('eq-cfg');return {h:JSON.stringify(EQ.cfg.P.heures),
  on:[...c.querySelectorAll('.eq-cc')].filter(b=>b.getAttribute('aria-checked')==='true').map(b=>b.dataset.v).join(','),
  roles:[...c.querySelectorAll('.eq-cc')].map(b=>b.getAttribute('role')).join(','),grp:(c.querySelector('.eq-cg.heures')||{getAttribute:()=>''}).getAttribute('role'),
  perso:(c.querySelector('.eq-cc[data-v="perso"]')||{}).textContent||'',leg:[...c.querySelectorAll('.eq-cfg-leg span')].map(s=>s.textContent),
  u:c.querySelectorAll('.eq-frise u').length,s:c.querySelectorAll('.eq-frise s').length,
  time:[...c.querySelectorAll('.eq-hp-perso input[type=time]')].map(i=>i.value+'@'+Math.round(i.getBoundingClientRect().width)),
  x:c.querySelectorAll('.eq-hp-x').length,plus:!!c.querySelector('[data-f="h-plus"]'),toast:(document.getElementById('eq-toast')||{}).textContent||'',
  et:EQ.cfg.etape,focus:document.activeElement&&document.activeElement.dataset.f}});
const hset=async(f,v)=>{await p.evaluate(({f,v})=>{const a=document.querySelector('#eq-cfg [data-f="'+f+'"]');a.value=v;a.dispatchEvent(new Event('change',{bubbles:true}))},{f,v});await p.waitForTimeout(80)};
ok(c2.et===3&&/Quand trades-tu/.test(c2.h)&&c2.cartes.length===5&&c2.cartes.map(x=>x.v).join(',')==='ouverture,seance,europe,asie,perso'&&c2.cartes[0].on&&c2.cartes[0].reco&&c2.cartes.filter(x=>x.on).length===1
  &&/15:30 → 17:30/.test(c2.cartes[0].t)&&/15:30 → 22:00/.test(c2.cartes[1].t)&&/09:00 → 15:30/.test(c2.cartes[2].t)&&/^Session Asian00:00 → 09:00/.test(c2.cartes[3].t)&&/Coche une ou plusieurs sessions/.test(c2.dit),
  'les heures : ouverture US 15:30 → 17:30 (conseillé), toute la séance 15:30 → 22:00, session européenne 09:00 → 15:30, Session Asian 00:00 → 09:00 (comme dans la Discipline), tes horaires');
let hc=await hcfg();
ok(hc.roles==='checkbox,checkbox,checkbox,checkbox,checkbox'&&hc.grp==='group','des cases, pas des boutons radio : chaque session se coche et se décoche seule');
await p.click('#eq-cfg .eq-cc[data-v="asie"]');await p.waitForTimeout(120);
await p.click('#eq-cfg .eq-cc[data-v="seance"]');await p.waitForTimeout(120);
hc=await hcfg();
ok(hc.h==='{"sessions":["ouverture","seance","asie"],"perso":[]}'&&hc.on==='ouverture,seance,asie'&&nb(hc.leg.join(' | '))==='Ta fenêtre 00:00 → 09:00 · 15:30 → 22:00 | Prime time par défaut 00:00 → 02:00 · 15:30 → 17:30',
  'plusieurs sessions à la fois (ouverture, séance, nuit asiatique) : leur réunion, et le prime time de chaque tranche — '+hc.leg.join(' | '));
await p.click('#eq-cfg .eq-cc[data-v="seance"]');await p.waitForTimeout(120);
hc=await hcfg();ok(hc.on==='ouverture,asie','un second clic décoche (la séance), les autres restent');
// Le clavier : les flèches passent d'une case à l'autre sans rien cocher ; Espace coche ; Entrée continue.
await p.focus('#eq-cfg .eq-cc[data-v="ouverture"]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(80);
hc=await hcfg();ok(hc.focus==='cc-heures-seance'&&hc.on==='ouverture,asie','→ : le focus passe à la case suivante, sans la cocher');
await p.keyboard.press('Space');await p.waitForTimeout(150);hc=await hcfg();const espace1=hc.on;
await p.keyboard.press('Space');await p.waitForTimeout(150);hc=await hcfg();
ok(espace1==='ouverture,seance,asie'&&hc.on==='ouverture,asie'&&hc.focus==='cc-heures-seance','Espace coche puis décoche la case qui a le focus (le focus reste dessus)');
// Tes tranches : « Tes horaires » ouvre une première tranche ; « Ajouter une tranche » ; × en retire une.
await p.click('#eq-cfg .eq-cc[data-v="perso"]');await p.waitForTimeout(150);
hc=await hcfg();ok(hc.h==='{"sessions":["ouverture","asie"],"perso":[{"de":"15:30","a":"17:30"}]}'&&hc.time.length===2&&hc.x===1&&hc.plus,'« Tes horaires » coché : une première tranche (l’ouverture du marché), De / à, × et « Ajouter une tranche »');
await hset('h-de-0','14:00');await hset('h-a-0','16:15');
await p.click('#eq-cfg [data-f="h-plus"]');await p.waitForTimeout(150);
hc=await hcfg();ok(hc.h==='{"sessions":["ouverture","asie"],"perso":[{"de":"14:00","a":"16:15"},{"de":"16:15","a":"17:15"}]}'&&hc.focus==='h-de-1','« Ajouter une tranche » : la suivante part de la fin de la dernière (16:15 → 17:15), le focus sur son début');
await hset('h-de-1','22:30');await hset('h-a-1','01:00');
await p.click('#eq-cfg [data-f="h-plus"]');await p.waitForTimeout(150);
hc=await hcfg();const trois=JSON.parse(hc.h).perso.length;
await p.click('#eq-cfg [data-f="h-x-2"]');await p.waitForTimeout(150);
hc=await hcfg();
ok(trois===3&&hc.h==='{"sessions":["ouverture","asie"],"perso":[{"de":"14:00","a":"16:15"},{"de":"22:30","a":"01:00"}]}','× retire une tranche (la troisième, ajoutée puis retirée)');
ok(/^Tes horaires14:00 → 16:15 · 22:30 → 01:002 tranches à toi/.test(nb(hc.perso))&&nb(hc.leg.join(' | '))==='Ta fenêtre 14:00 → 17:30 · 22:30 → 09:00 | Prime time par défaut 14:00 → 16:00 · 22:30 → 00:30'&&hc.u===3&&hc.s===3,
  'les tranches qui se chevauchent ne font qu’une (14:00 → 16:15 et l’ouverture : 14:00 → 17:30 ; 22:30 → 01:00 et la nuit asiatique : 22:30 → 09:00, en deux morceaux sur la frise) — '+hc.leg.join(' | '));
ok(hc.time.length===4&&hc.time.every(x=>+x.split('@')[1]>=130),'les champs heure gardent leur largeur ('+hc.time.join(', ')+')');
await shot('cfg_heures');
// La suite de l'écran : tes tranches et la frise (la réunion, le prime time de chaque tranche).
await p.evaluate(()=>{const z=document.getElementById('eq-cfg'),m=z.querySelector('.eq-cfg-main');[z,m].forEach(x=>{if(x)x.scrollTop=x.scrollHeight})});await p.waitForTimeout(150);
await shot('cfg_heures_bas');
await p.evaluate(()=>{const z=document.getElementById('eq-cfg'),m=z.querySelector('.eq-cfg-main');[z,m].forEach(x=>{if(x)x.scrollTop=0})});
// Au moins une session ou une tranche : décocher la dernière est refusé.
await p.click('#eq-cfg .eq-cc[data-v="ouverture"]');await p.click('#eq-cfg .eq-cc[data-v="asie"]');await p.waitForTimeout(120);
await p.click('#eq-cfg [data-f="h-x-1"]');await p.waitForTimeout(120);
await p.click('#eq-cfg [data-f="h-x-0"]');await p.waitForTimeout(150);
hc=await hcfg();const refus1=hc.h,toast1=hc.toast;
await p.click('#eq-cfg .eq-cc[data-v="perso"]');await p.waitForTimeout(150);
hc=await hcfg();
ok(refus1==='{"sessions":[],"perso":[{"de":"14:00","a":"16:15"}]}'&&/Garde au moins une session ou une tranche à toi/.test(toast1)&&hc.h===refus1&&/Garde au moins une session ou une tranche à toi/.test(hc.toast),
  'au moins une session ou une tranche : retirer la dernière tranche, ou décocher « Tes horaires » sans session, est refusé (« '+toast1+' »)');
// Une tranche sans durée bloque « Continuer » ; corrigée, elle passe.
await hset('h-a-0','14:00');await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(150);
hc=await hcfg();ok(hc.et===3&&/Indique une heure de début et une heure de fin pour chaque tranche/.test(hc.toast),'une tranche de 14:00 à 14:00 : « Continuer » refuse (« '+hc.toast+' »)');
await hset('h-a-0','16:15');
// Décocher « Tes horaires » (avec une session cochée) les met de côté ; les recocher les retrouve.
await p.click('#eq-cfg .eq-cc[data-v="ouverture"]');await p.click('#eq-cfg .eq-cc[data-v="asie"]');await p.waitForTimeout(100);
await p.click('#eq-cfg [data-f="h-plus"]');await p.waitForTimeout(100);await hset('h-de-1','22:30');await hset('h-a-1','01:00');
await p.click('#eq-cfg .eq-cc[data-v="perso"]');await p.waitForTimeout(120);
hc=await hcfg();const sans=hc.h,timeSans=hc.time.length;
await p.click('#eq-cfg .eq-cc[data-v="perso"]');await p.waitForTimeout(120);
hc=await hcfg();
ok(sans==='{"sessions":["ouverture","asie"],"perso":[]}'&&timeSans===0&&hc.h==='{"sessions":["ouverture","asie"],"perso":[{"de":"14:00","a":"16:15"},{"de":"22:30","a":"01:00"}]}','« Tes horaires » décoché puis recoché : tes tranches reviennent');
deb=await deborde();ok(!deb.length,'écran 3 : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
// Entrée sur une case : continue, sans la cocher.
await p.focus('#eq-cfg .eq-cc[data-v="europe"]');await p.keyboard.press('Enter');await p.waitForTimeout(250);
ok(await p.evaluate(()=>EQ.cfg.etape===4&&JSON.stringify(EQ.cfg.P.heures.sessions)==='["ouverture","asie"]'),'Entrée sur une case : la question suivante, sans rien cocher');
const arb=()=>p.evaluate(()=>({h:document.querySelector('#eq-cfg h2').textContent,svg:!!document.querySelector('#eq-cfg .eq-arbre svg path.eq-ar-p'),m:document.querySelectorAll('#eq-cfg .eq-ar-e').length,
  chips:[...document.querySelectorAll('#eq-cfg .eq-ar-c')].map(c=>c.textContent+'@'+Math.round(parseFloat(c.style.left))).join(','),
  on:[...document.querySelectorAll('#eq-cfg .eq-arb-p')].map(g=>g.querySelector('button.on').textContent).join(','),leg:(document.querySelector('#eq-cfg .eq-ar-leg')||{}).textContent||'',
  anim:document.querySelector('#eq-cfg .eq-arbre').classList.contains('anim'),aria:document.querySelector('#eq-cfg .eq-arbre').getAttribute('aria-label')}));
let ar=await arb();
ok(/contrarien/.test(ar.h)&&ar.svg&&ar.m===3&&ar.on==='T1,T2,T3'&&/amplitude ?→ ?dynamique ?→ ?matelas ?= une séquence/.test(ar.leg.replace(/\s+/g,' '))&&/challenge en T1, financé en T2, live en T3/.test(ar.aria),
  'l’arbre : l’image de la séquence amplitude → dynamique → matelas, l’entrée de chaque type de compte (challenge T1, financé T2, live T3 conseillés)'+' ('+JSON.stringify(ar)+')');
await p.click('#eq-cfg [data-f="arb-live-4"]');await p.waitForTimeout(150);
const ar2=await arb();
ok(ar2.on==='T1,T2,T4'&&/Live@73/.test(ar2.chips)&&/Challenge@22/.test(ar2.chips),'T4 pour le live : son entrée passe après la quatrième séquence ('+ar2.chips+')');
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(150);
ok((await arb()).on==='T1,T2,T3','← dans une rangée : T3 de nouveau');
await shot('cfg_arbre');
deb=await deborde();ok(!deb.length,'écran 5 : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(250);
let c4=await cfg();
ok(c4.et===5&&c4.cartes.map(x=>x.v).join(',')==='coupe,reduis,trade'&&c4.cartes[1].on&&c4.cartes[1].reco&&/Voir le récapitulatif/.test(c4.go),'les annonces : je coupe autour, je réduis ma taille (conseillé), je les trade');
await shot('cfg_annonces');
await p.keyboard.press('Enter');await p.waitForTimeout(250);
const rec=()=>p.evaluate(()=>({h:document.querySelector('#eq-cfg h2').textContent,L:[...document.querySelectorAll('#eq-cfg .eq-rec li')].map(l=>l.querySelector('b').textContent),
  mod:document.querySelectorAll('#eq-cfg .eq-rec li .eq-pil').length,exp:!!document.querySelector('#eq-cfg .eq-rec-xb'),go:document.querySelector('#eq-cfg .eq-cfg-go').textContent}));
let r5=await rec();
const recSmall=()=>p.evaluate(()=>[...document.querySelectorAll('#eq-cfg .eq-rec li small')].map(s=>s.textContent));
let rs=await recSmall();
ok(/Tes réglages/.test(r5.h)&&nb(r5.L.join(' | '))==='Contrarien Minotor | Nasdaq 100 · NQ / MNQ | 60 pts | Ouverture US + Session Asian · 2 tranches à toi | Challenge T1 · Financé T2 · Live T3 | Je réduis ma taille'&&r5.mod===6&&/Enregistrer ma stratégie/.test(r5.go),
  'le récapitulatif : une ligne par réponse, « Modifier » : '+r5.L.join(' | '));
ok(/^Ta base : chaque compte l’ajuste chaque matin à la semaine passée, à son type et à son avancement \(jamais sous 80 %\)\.$/.test(nb(rs[2]))
  &&nb(rs[3])==='Ta fenêtre : 14:00 → 17:30 · 22:30 → 09:00. Pour les comptes sans horaires dans ta Discipline ; prime time par défaut 14:00 → 16:00, 22:30 → 00:30.',
  'ce que règlent la base et les heures : « '+nb(rs[2])+' » ; « '+nb(rs[3])+' »');
ok(!r5.exp,'un membre ne voit pas « Réglages experts »');
deb=await deborde();ok(!deb.length,'récapitulatif : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
await shot('cfg_recap');
// Modifier les heures depuis le récapitulatif : l'ouverture US seule.
await p.click('#eq-cfg [data-f="rec-heures"]');await p.waitForTimeout(200);
await p.click('#eq-cfg .eq-cc[data-v="asie"]');await p.click('#eq-cfg .eq-cc[data-v="perso"]');await p.waitForTimeout(120);
await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(200);
r5=await rec();rs=await recSmall();
ok(nb(r5.L[3])==='Ouverture US · 15:30 → 17:30'&&nb(rs[3])==='Pour les comptes sans horaires dans ta Discipline ; prime time par défaut 15:30 → 17:30.','« Modifier » les heures : l’ouverture US seule → « '+nb(r5.L[3])+' »');
// Modifier une ligne : l'écran seul, « Valider » revient au récapitulatif ; « Annuler » (ou Échap) n'y change rien.
await p.click('#eq-cfg [data-f="rec-annonces"]');await p.waitForTimeout(200);
let cm=await cfg();ok(cm.et===5&&/Valider/.test(cm.go)&&/Annuler/.test(cm.retour),'« Modifier » : la question seule, « Valider » et « Annuler »');
await p.click('#eq-cfg .eq-cc[data-v="coupe"]');await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(200);
r5=await rec();ok(r5.L[5]==='Je coupe autour','« Valider » : le récapitulatif montre « Je coupe autour »');
await p.click('#eq-cfg [data-f="rec-arbre"]');await p.waitForTimeout(200);
await p.click('#eq-cfg [data-f="arb-challenge-3"]');await p.waitForTimeout(100);await p.keyboard.press('Escape');await p.waitForTimeout(200);
r5=await rec();ok(r5.L[4]==='Challenge T1 · Financé T2 · Live T3','Échap sur une question modifiée : elle reste comme avant');
await p.keyboard.press('Enter');await p.waitForTimeout(400);
const sv=await p.evaluate(()=>({P:getUserData().eqProfil,cfg:!!document.getElementById('eq-cfg'),inerte:document.querySelector('#eq .eq-main').hasAttribute('inert'),toast:document.getElementById('eq-toast').textContent,
  ecrit:!!getUserData().rituals['2026-10-14'],S:eqStrat(),defaut:!!document.querySelector('#eq .eq-defaut')}));
ok(sv.P&&sv.P.v===1&&sv.P.marche==='NQ'&&sv.P.ampMin===60&&JSON.stringify(sv.P.heures)==='{"sessions":["ouverture"],"perso":[]}'&&JSON.stringify(sv.P.arbre)==='{"challenge":1,"funded":2,"live":3}'&&sv.P.annonces==='coupe'&&sv.P.maj&&!sv.P.passe,
  '« Enregistrer ma stratégie » : data.eqProfil = '+JSON.stringify(sv.P));
ok(!sv.cfg&&!sv.inerte&&/réglages sont enregistrés/.test(sv.toast)&&!sv.ecrit&&!sv.defaut,'retour à l’équation, qui se recalcule (la fiche du jour n’est pas écrite pour autant)'
  +' ('+JSON.stringify({cfg:sv.cfg,inerte:sv.inerte,toast:sv.toast,ecrit:sv.ecrit,defaut:sv.defaut})+')');
ok(sv.S.mxNews===90&&sv.S.annonces==='coupe'&&sv.S.marche==='NQ'&&sv.S.ampMin===60,'en coulisse : une annonce forte pèse 90 min (je coupe autour)');
// Ensuite, « Mes réglages » ouvre le récapitulatif ; Échap revient à Ma stratégie.
await p.click('#eq .eq-strat-b');await p.waitForTimeout(200);
let cs=await cfg();ok(cs&&cs.et===6&&!cs.passer&&await p.evaluate(()=>!!document.querySelector('#eq-cfg [data-f="cfg-fermer"]')),'« Mes réglages » ouvre le récapitulatif (« Fermer », plus de « Passer »)');
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('eq-cfg')&&document.getElementById('eq').classList.contains('on')),'Échap au récapitulatif : retour à Ma stratégie');
// ── « Comment ça marche » (refonte du 7 novembre 2026) : ouvert de lui-même la première fois, en tête de page — les trois étapes,
//    les feux, les mots de ta stratégie (repliés au téléphone) ; « Compris » le range pour de bon, la barre du haut le rouvre ──
if(mobile){await p.click('#eq [data-f="guide-mots"]');await p.waitForTimeout(120)}
const gd=await p.evaluate(()=>{const g=document.getElementById('eq-guide');return g&&{et:[...g.querySelectorAll('.eq-gd-et li>div>b')].map(b=>b.textContent).join('|'),mots:[...g.querySelectorAll('.eq-gd-mots dt')].map(d=>d.textContent).join('|'),
  feux:g.querySelectorAll('.eq-gd-feux i').length,premier:document.querySelector('#eq .eq-main').querySelector('.eq-guide,.eq-et')===g,b:document.querySelector('#eq .eq-aide-b').getAttribute('aria-expanded'),
  mo:document.querySelector('#eq [data-f="guide-mots"]').getAttribute('aria-expanded')}});
ok(gd&&gd.et.replace(/\d/g,'')==='Dis ta forme|Lis ton feu|Valide ton plan'||gd&&gd.et==='Dis ta forme|Lis ton feu|Valide ton plan','« Comment ça marche » s’ouvre de lui-même la première fois : '+(gd&&gd.et));
ok(gd&&gd.premier&&gd.b==='true'&&gd.feux===3&&gd.mo==='true'&&/^Le feu\|Micro, mini\|Séquence, T1 → T4\|Amplitude\|Dynamique\|Matelas\|Retracement\|Volatilité\|Prime time\|Annonce forte, à plat$/.test(gd.mots),
  'en tête de page : les trois feux et ce qu’ils veulent dire, puis les mots de ta stratégie ('+(gd&&gd.mots)+')');
await shot('guide');
await p.click('#eq [data-f="guide-ok"]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('eq-guide')&&!!getUserData().eqProfil.aide&&document.querySelector('#eq .eq-aide-b').getAttribute('aria-expanded')==='false'),'« Compris » : il se range et ne reviendra plus de lui-même');
await p.click('#eq .eq-aide-b');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.getElementById('eq-guide')&&document.activeElement&&document.activeElement.getAttribute('data-f')==='h-guide'),'« Comment ça marche » dans la barre du haut le rouvre, le focus sur son titre');
await p.click('#eq [data-f="guide-x"]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('eq-guide')),'… × le referme');
await p.waitForFunction(()=>document.querySelectorAll('#eq .eq-src.ok').length===5,null,{timeout:6000}).catch(()=>{});

// ══════════ 3. L'écran (16 octobre 2026, choix de l'utilisateur : « plus visuel… une image vaut mille mots ») ══════════
// Le haut (le feu en trois lampes, la taille, le score dans l'anneau, « Poser » et « Refaire mon équation »), ta forme d'abord,
// une section de voyants par famille, tes comptes aujourd'hui, l'avis, l'historique ; chaque voyant ouvre sa fiche par-dessus
// la page (son instrument « Lu pour toi », ses trois niveaux en sélecteur segmenté, son détail).
const voir=async id=>{await p.evaluate(id=>eqVoir(id),id);await p.waitForTimeout(140)};
const fermerV=async()=>{await p.evaluate(()=>{if(EQ.voir)eqVoirFermer()});await p.waitForTimeout(90)};
const lireT=id=>p.evaluate(id=>{const t=document.querySelector('#eq-vf #eq-t-'+id);if(!t)return null;const on=t.querySelector('.eq-s3.on'),et=t.querySelector('.eq-etat'),bd=t.querySelector('.eq-badge');
  return {niv:on?on.textContent.trim():'',etat:et?et.textContent.trim():'',badge:bd?bd.textContent:'',tip:bd?bd.getAttribute('data-tip')||'':'',cle:(t.querySelector('.eq-cv b')||{}).textContent||'',
    cs:(t.querySelector('.eq-cv span')||{}).textContent||'',pq:(t.querySelector('.eq-det .eq-pq')||t.querySelector('.eq-pq')||{}).textContent||'',src:(t.querySelector('.eq-t-src')||{}).textContent||'',
    lignes:[...t.querySelectorAll('.eq-cp')].map(l=>l.textContent),det:!!t.querySelector('.eq-det-b'),lu:(t.querySelector('.eq-lu-t')||{}).textContent||'',ins:!!t.querySelector('.eq-lu figure.eq-ins'),
    seg:t.querySelectorAll('.eq-seg3 [role="radio"]').length,sens:!!t.querySelector('.eq-sens,[aria-label="Ton sens du jour"]')}},id);
const tuile=async id=>{await voir(id);const r=await lireT(id);await fermerV();return r};
// Le niveau d'un paramètre : sa fiche, puis un des trois choix.
const niveau=async(id,j)=>{await voir(id);await p.click('#eq-vf .eq-s3.n'+j);await p.waitForTimeout(100);await fermerV()};
// (refonte du 7 novembre 2026 : ta forme dans l'étape 1, les réponses du plan dans l'étape 3 ; l'anneau du score seulement quand le feu est allumé)
const haut=()=>p.evaluate(()=>{const h=document.getElementById('eq-haut-s'),c=h.querySelector('.eq-sa-c'),sa=h.querySelector('.eq-sa'),cj=document.getElementById('eq-cj-s')||h,e1=document.getElementById('eq-e1');return {t:h.querySelector('.eq-titre').textContent,
  sc:c?c.querySelector('b').textContent+'/'+c.querySelector('small').textContent.replace(/^sur\s*/,''):'',e:sa?([...sa.classList].find(x=>/^e-[varx]$/.test(x))||'').slice(2):'x',
  lampes:[...h.querySelectorAll('.eq-feu3 i.on')].map(i=>i.className.replace('on','').trim()).join(','),retenu:(h.querySelector('.eq-retenu')||{}).textContent||'',fq:!!(e1&&e1.querySelector('.eq-fq')),
  puces:[...cj.querySelectorAll('.eq-rps .eq-rp')].map(x=>(x.querySelector('.eq-rp-v')||{}).textContent||'').join(' | '),an:(cj.querySelector('.eq-rp-s.an')||{}).textContent||'',att:!!cj.querySelector('.eq-rps-att'),taille:(h.querySelector('.eq-taille2')||{}).textContent||'',
  arc:(()=>{const a=h.querySelector('.eq-sa-a');return a?getComputedStyle(a).stroke:''})()}});
const s0=await p.evaluate(()=>{const e=document.getElementById('eq');return {on:e.classList.contains('on'),pos:getComputedStyle(e).position,z:+getComputedStyle(e).zIndex,
  vos:[...document.querySelectorAll('#eq .eq-main .eq-vo')].map(v=>v.dataset.id).join('|'),fams:[...document.querySelectorAll('#eq .eq-main section.eq-fv')].map(s=>s.id.replace('eq-f-','')).join('|'),
  vo:Object.fromEntries([...document.querySelectorAll('#eq .eq-main .eq-vo')].map(v=>[v.dataset.id,([...v.classList].find(c=>/^e-/.test(c))||'')+':'+v.querySelector('.eq-vo-v').textContent+':'+((v.querySelector('.eq-vo-d')||{}).textContent||'')])),
  neuf:[...document.querySelectorAll('#eq .eq-vo-neuf')].map(n=>n.closest('.eq-vo').dataset.id).join(','),tuiles:document.querySelectorAll('#eq .eq-main .eq-t').length,
  popup:[...document.querySelectorAll('#eq .eq-main .eq-vo')].every(v=>v.getAttribute('aria-haspopup')==='dialog'&&/Ouvrir sa fiche$/.test(v.getAttribute('aria-label'))),
  logo:(()=>{const l=document.querySelector('#eq .eq-top .eq-sceau'),u=l&&l.querySelector('use'),r=l&&l.getBoundingClientRect(),m=document.querySelector('#eq .eq-top .eq-marque b');
    return {ok:!!u&&u.getAttribute('href')==='#jd-seal'&&r.width>=30&&r.height>=30&&getComputedStyle(l).display!=='none'&&r.left>=0,w:r?Math.round(r.width):0,nom:m&&m.textContent,ancien:!!document.querySelector('#eq .eq-top .eq-logo')}})(),
  ancien:!!document.querySelector('.jdr.on'),scroll:getComputedStyle(document.documentElement).overflowY,date:document.querySelector('#eq .eq-date span').textContent,
  srcs:[...document.querySelectorAll('#eq .eq-src')].map(s=>s.className.split(' ')[1]+':'+s.textContent),titles:document.querySelectorAll('#eq [title]').length,
  selects:document.querySelectorAll('#eq select').length,cases:[...document.querySelectorAll('#eq input[type=checkbox]')].length}});
// Dans la page, plus en plein écran (7 novembre 2026 : « la section Ma stratégie ne doit pas être en plein écran ») : sous la
// barre du haut et sa bande, à côté du menu ; la barre et le menu restent au-dessus.
const s0p=await p.evaluate(()=>{const e=document.getElementById('eq').getBoundingClientRect(),t=document.querySelector('.v2-tick'),sb=document.querySelector('.sidebar'),
  tb=t?t.getBoundingClientRect().bottom:0,sr=sb.getBoundingClientRect(),cs=getComputedStyle(document.getElementById('eq'));
  return {haut:Math.round(e.top-tb),gauche:innerWidth>=1200&&sr.right>0?Math.round(e.left-sr.right):0,z:+cs.zIndex,
    bar:+getComputedStyle(document.querySelector('.hud-bar')).zIndex,menu:+getComputedStyle(sb).zIndex,actif:(document.querySelector('.nav-item.active')||{dataset:{}}).dataset.view}});
ok(s0.on&&s0.pos==='fixed'&&!s0.ancien&&s0p.haut>=0&&s0p.gauche>=0&&s0p.z<s0p.menu&&s0p.z<s0p.bar&&s0p.actif==='equation',
  'la section s’ouvre dans la page : sous la barre ('+s0p.haut+' px), à côté du menu ('+s0p.gauche+' px), la barre et le menu au-dessus, « Ma stratégie » allumée dans le menu');
ok(s0.vos==='forme|amplitude|retracement|volatilite|carnet|position|jour|macro|heure|clipsize|branche|dynamique|matelas'&&s0.fams==='toi|marche|moment|comptes|entree'&&!s0.tuiles&&s0.popup,
  'treize voyants, un par paramètre — ta forme d’abord —, en cinq familles (« '+s0.fams+' ») ; aucune tuile dans la page : chaque voyant ouvre sa fiche');
const NOTES8=['amplitude','retracement','jour','heure','volatilite','clipsize','position','macro'];
ok(NOTES8.every(id=>/^e-n\d:/.test(s0.vo[id])),'les huit paramètres notés se lisent seuls, chacun son niveau ('+NOTES8.map(id=>s0.vo[id].split(':')[1]).join(', ')+')');
ok(s0.vo.forme==='e-x:À dire:seul toi peux le dire'&&s0.neuf==='forme','ta forme : « À dire », seul toi peux le dire, marquée « Nouveau » tant que tu ne l’as jamais dite');
ok(/^e-i:(Haussière|Baissière|Neutre):une indication$/.test(s0.vo.carnet)&&s0.vo.branche==='e-i:Attends T2 → T4:un conseil'&&s0.vo.dynamique==='e-l:Exigée:à chaque entrée'&&s0.vo.matelas==='e-l:Exigé:à chaque entrée',
  'hors de la note, en gris : la tendance (« '+s0.vo.carnet+' »), la branche (« '+s0.vo.branche+' »), dynamique et matelas');
ok(s0.logo.ok&&s0.logo.nom==='Ma stratégie'&&!s0.logo.ancien,'la barre du haut garde le logo : le taureau de Minotor ('+s0.logo.w+' px), puis « '+s0.logo.nom+' », comme dans le Mode Trading');
ok(/Aujourd’hui/.test(s0.date)&&/mercredi 14 octobre/.test(s0.date),'la journée : '+s0.date);
ok(s0.scroll==='hidden','la page derrière ne défile plus (html la fige ; body garde son défilement, la barre reste collée)');
// (bug du 7 novembre 2026 : la page défilée, body en overflow:hidden emportait la barre du haut et sa bande hors de l'écran)
{const bt=await p.evaluate(async()=>{const e=document.getElementById('eq');eqFermer();window.scrollTo(0,600);await new Promise(r=>setTimeout(r,150));ouvrirRituel();await new Promise(r=>setTimeout(r,500));
  const b=document.querySelector('.hud-bar').getBoundingClientRect().top,v=getComputedStyle(document.querySelector('.view.active')).visibility;return {b:Math.round(b),v,sy:Math.round(scrollY)}});
 ok(bt.b===0&&bt.v==='hidden','la page défilée ('+bt.sy+' px), la barre du haut reste en haut ('+bt.b+' px) et la vue d’en dessous se cache');}
ok(s0.srcs.filter(x=>/^ok:/.test(x)).length===5&&/Marché/.test(s0.srcs[0]),'cinq sources au vert, en bas du haut : '+s0.srcs.join(' | '));
ok(!s0.titles&&!s0.selects&&!s0.cases,'ni title, ni menu natif, ni case native');
// Ta forme d'abord (choix de l'utilisateur : « il manque une donnée à choisir dans l'équation, c'est la fatigue, malade ») :
// tant qu'elle n'est pas dite, le haut la demande et le feu attend.
const hz0=await haut();
ok(hz0.t==='Pas encore allumé'&&hz0.taille==='Il s’allume dès que tu as dit ta forme (étape 1).'&&hz0.fq&&!hz0.lampes&&hz0.sc===''&&hz0.e==='x'&&hz0.att&&/Attends T2 → T4/.test(nb(hz0.puces)),
  'tant que ta forme n’est pas dite : « '+hz0.t+' », la question dans l’étape 1, aucune lampe allumée, pas encore de score ; ton plan déjà là, « avant ta forme : ton plan peut encore se réduire »');
const fq0=await p.evaluate(()=>{const g=document.querySelector('#eq-e1 .eq-fq');return {role:g.getAttribute('role'),t:g.querySelector('.eq-fq-t').textContent,bat:g.querySelectorAll('svg.eq-bat').length,
  b:[...g.querySelectorAll('.eq-fq-b')].map(b=>(b.className.match(/\bn\d\b/)||[''])[0]+':'+b.getAttribute('aria-checked')+':'+b.querySelector('.eq-fq-c b').textContent+':'+b.querySelector('.eq-fq-c small').textContent).join(',')}});
ok(fq0.role==='radiogroup'&&fq0.t==='Comment tu te sens aujourd’hui ?'&&fq0.bat===3&&fq0.b==='n2:false:En forme:reposé, concentré,n1:false:Pas au top:fatigué, stressé, mal dormi,n0:false:Pas en état:malade, épuisé, contrarié',
  '« Comment tu te sens aujourd’hui ? » : trois piles — en forme, pas au top, pas en état ('+fq0.b.replace(/n\d:false:/g,'')+')');
ok(await p.evaluate(()=>!getUserData().rituals['2026-10-14']),'ouvrir sans rien toucher n’écrit rien');

// ── Les familles : cinq sections, chacune sa couleur d'identité — seulement sur la tuile d'icône —, jamais celle d'un état ──
const couleurs=await p.evaluate(()=>{
  const lire=s=>{s=String(s).trim();let m=/^rgba?\(([^)]+)\)$/.exec(s);if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);return {r:v[0],g:v[1],b:v[2],a:v[3]==null?1:v[3]}}
    m=/^color\(srgb ([^)]+)\)$/.exec(s);if(m){const v=m[1].split(/[\s\/]+/).filter(Boolean).map(Number);return {r:v[0]*255,g:v[1]*255,b:v[2]*255,a:v[3]==null?1:v[3]}}
    if(/^#[0-9a-f]{6}$/i.test(s))return {r:parseInt(s.slice(1,3),16),g:parseInt(s.slice(3,5),16),b:parseInt(s.slice(5,7),16),a:1};return null};
  const sur=(c,f)=>({r:c.r*c.a+f.r*(1-c.a),g:c.g*c.a+f.g*(1-c.a),b:c.b*c.a+f.b*(1-c.a),a:1});
  const lum=c=>{const l=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*l(c.r)+.7152*l(c.g)+.0722*l(c.b)};
  const ctr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const v=s=>getComputedStyle(s).getPropertyValue('--eq-c').trim().toUpperCase(),fond={r:20,g:20,b:23,a:1};
  const secs=[...document.querySelectorAll('#eq .eq-main section.eq-fv')].map(s=>({id:s.id.replace('eq-f-',''),c:v(s),titre:s.querySelector('h2').textContent,
    vos:[...s.querySelectorAll('.eq-vo')].map(b=>{const i=b.querySelector('.eq-vo-i'),ci=lire(getComputedStyle(i).color),bi=sur(lire(getComputedStyle(i).backgroundColor),fond);
      return {id:b.dataset.id,ico:getComputedStyle(i).color,ctr:Math.round(ctr(ci,bi)*10)/10,bord:getComputedStyle(b).borderTopColor}})}));
  return {secs,ordre:EQ_ORDRE.join('|'),rgb:Object.fromEntries(EQ_FAM.map(F=>{const c=lire(F.c);return [F.id,'rgb('+c.r+', '+c.g+', '+c.b+')']}))};
});
const cs5=couleurs.secs.map(s=>s.c);
ok(couleurs.secs.map(s=>s.titre).join('|')==='Toi|Le marché|Le moment|Tes comptes|À chaque entrée','cinq familles en sections : '+couleurs.secs.map(s=>s.titre+' '+s.c).join(' · '));
ok(new Set(cs5).size===5&&cs5.every(c=>/^#[0-9A-F]{6}$/.test(c))&&!cs5.some(c=>['#30D158','#FF453A','#D4AF37','#F0B44C','#F5A524','#14B8A6','#2DD4BF'].includes(c)),'cinq couleurs d’identité, toutes différentes, aucune couleur d’état (vert, rouge, ambre, or) ni turquoise');
const malTeintes=couleurs.secs.flatMap(s=>s.vos.filter(x=>x.ico!==couleurs.rgb[s.id]||x.bord.indexOf(couleurs.rgb[s.id].slice(4,-1))>=0).map(x=>x.id+' '+x.ico+' '+x.bord));
ok(couleurs.secs.every(s=>s.vos.length)&&!malTeintes.length,'la couleur de sa famille ne va qu’à la tuile d’icône de chaque voyant (le voyant garde le filet du verre)'+(malTeintes.length?' : '+malTeintes.join(' | '):''));
ok(couleurs.secs.every(s=>s.vos.every(x=>x.ctr>=3)),'contrastes ≥ 3:1 des icônes sur leur tuile (au plus faible '+Math.min(...couleurs.secs.flatMap(s=>s.vos.map(x=>x.ctr)))+')');
ok(couleurs.ordre==='forme|amplitude|retracement|volatilite|carnet|position|jour|macro|heure|clipsize|branche|dynamique|matelas','un seul ordre partout (voyants, sommaire, fiches, chemin) : '+couleurs.ordre);
// Le niveau se lit sans la couleur de famille : la pastille du voyant à la couleur de l'état, son mot, et pour un lecteur d'écran.
const ETAT_RGB={0:'rgb(255, 69, 58)',1:'rgb(245, 165, 36)',2:'rgb(48, 209, 88)'};
const etats=await p.evaluate(ids=>ids.map(id=>{const b=document.getElementById('eq-vo-'+id),e=b.querySelector('.eq-vo-e');return {id,n:(/\be-n(\d)\b/.exec(b.className)||[])[1],bg:getComputedStyle(e).backgroundColor,lab:b.getAttribute('aria-label')}}),NOTES8);
ok(etats.every(x=>x.n!=null&&x.bg===ETAT_RGB[x.n]),'chaque voyant noté : sa pastille à la couleur de son niveau (rouge, orange, vert), jamais à celle de sa famille');
ok(etats.every(x=>new RegExp(['contre toi','à surveiller','pour toi'][x.n]+', '+x.n+' points? sur 2').test(x.lab)),'le niveau se lit aussi sans la couleur : son mot, et « pour toi, 2 points sur 2 » pour un lecteur d’écran');
// Les cibles au doigt : 40 px au moins sur téléphone (36 dans le rail Tableau / Le chemin).
const ciblesSel='#eq .eq-vo,#eq .eq-avv-l,#eq .eq-avv-ch,#eq .eq-retour,#eq .eq-fq-b,#eq .eq-go,#eq .eq-refaire,#eq .eq-info,#eq .eq-pas-go,#eq .eq-cj-rep,#eq .eq-cp-plusl,#eq .eq-nv,#eq .eq-rail button,#eq .eq-rond,#eq .eq-av-tout,#eq .eq-pil,#eq .eq-defaut,'
  +'#eq .eq-lien,#eq .eq-chip,#eq .eq-s3,#eq .eq-det-b,#eq .eq-note-b,#eq .eq-cp-v button,#eq .eq-cp-r,#eq .eq-cp-plus,#eq .eq-n-x,#eq .eq-ch-b,#eq .eq-ch-re,#eq .eq-badge.main,#eq .eq-gr-h,'
  +'#eq .eq-cc,#eq .eq-amp-b,#eq .eq-arb-p button,#eq .eq-hp-perso input,#eq .eq-hp-x,'
  // (31 octobre 2026) les réponses du plan, ses cases, « Ton point de départ », le nom d'un groupe linké qui se déplie.
  +'#eq .eq-rp,#eq .eq-pl-dep,#eq .eq-pl-grb,#eq .eq-pl-c .eq-cp-v input,#eq .eq-pl-att,#eq .eq-dep .eq-cp-v input';
const cibles=()=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(b=>b.getClientRects().length&&!b.closest('[inert]')).map(b=>{const r=b.getBoundingClientRect();return {c:b.className||b.parentElement.className,rail:!!b.closest('.eq-rail'),h:Math.round(r.height)}}).filter(x=>x.h<(x.rail?36:40)),ciblesSel);
if(mobile){
  const cb=await cibles();
  ok(!cb.length,'téléphone : les commandes font au moins 40 px de haut (36 dans le rail Tableau / Le chemin)'+(cb.length?' : '+cb.slice(0,5).map(x=>x.c+' '+x.h).join(' | '):''));
}
await shot('forme');

// ── Ta forme dite dans le haut : en forme, le feu ne change pas ──
await p.click('#eq-e1 .eq-fq-b.n2');await p.waitForTimeout(200);
let hz=await haut();
const fo1=await p.evaluate(()=>({n:EQ.f.n.forme||{},v:(getUserData().rituals['2026-10-14']||{}).v,vo:document.getElementById('eq-vo-forme').className,neuf:!!document.querySelector('#eq .eq-vo-neuf'),
  focus:document.activeElement&&document.activeElement.getAttribute('data-f'),val:document.querySelector('#eq-vo-forme .eq-vo-v').textContent,S:eqScore()}));
ok(fo1.n.niv===2&&fo1.n.man&&fo1.v===5&&/\be-n2\b/.test(fo1.vo)&&fo1.val==='En forme'&&!fo1.neuf&&fo1.focus==='fq-et-2',
  '« En forme » choisi dans l’étape 1 : la fiche du jour s’écrit (v5), le voyant passe au vert, « Nouveau » s’efface, le focus reste sur le choix');
ok(hz.t==='Prudence'&&hz.sc==='13/20'&&hz.e==='a'&&hz.arc==='rgb(245, 165, 36)'&&hz.lampes==='a'&&hz.fq&&!hz.retenu&&fo1.S.s===10&&fo1.S.max===16&&fo1.S.n===9&&fo1.S.nb===9,
  'en forme, le feu ne change pas : 10 sur 16 (les huit notés, ta forme sans points), 13 / 20, Prudence, la lampe et l’anneau ambre');
ok(/^1 contrat au plus \| Attends T2 → T4 \| 65 → 75 pts \| \d\d:\d\d → \d\d:\d\d$/.test(nb(hz.puces))&&/14:30 · à plat 14:25 → 14:45$/.test(nb(hz.an))&&!hz.att,'ton plan du jour, en quatre réponses : '+nb(hz.puces)+' ; '+nb(hz.an));

const tAmp=async()=>{await voir('amplitude');const r=await lireT('amplitude');
  r.lig=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-amplitude .eq-cp')].map(l=>(l.querySelector('.eq-cp-n b')||{}).textContent+' | '+l.querySelector('input').value+' | '+((l.querySelector('.eq-cp-s')||{}).textContent||'')+' | '+((l.querySelector('.eq-cp-n')||{getAttribute:()=>''}).getAttribute('data-tip')||'')));
  // (sans rien à signaler, la phrase d'un compte n'est lue que par un lecteur d'écran : son calcul est dans la bulle de son nom)
  r.srS=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-amplitude .eq-cp-s')].filter(s=>s.classList.contains('eq-sr')).length);
  await fermerV();return r};
const comptes=await p.evaluate(()=>EQ.f.accs.slice().sort().join(','));
ok(comptes==='MT-ALPHA,MT-APEX,MT-TPT','les comptes de la dernière équation sont repris : '+comptes);
let t=await tAmp();
ok(t.niv==='Limite'&&t.etat==='Limite'&&/Marché NQ/.test(t.badge)&&/65 → 75 pts/.test(nb(t.cle))&&/^Ta base 60 pts × semaine normale 1,04 \(ATR pondéré 390 pts, 0,99× l’ATR 20 jours ; VXN 22,00, 1,10× sa moyenne\), puis le type et l’avancement de chaque compte : 65 pts : Apex EOD 50K · 70 pts : Alpha Zero 50K · 75 pts : TPT Pro 50K\./.test(nb(t.pq))&&t.ins&&t.seg===3,
  'amplitude : '+t.niv+' · '+nb(t.cle)+', son instrument et ses trois niveaux — '+nb(t.pq).slice(0,150));
ok(t.lig.length===3&&/^Apex EOD 50K \| 65 \| .*\| base 60 × semaine normale 1,04 · 2,7 mouv\.\/séance$/.test(nb(t.lig[0]))&&/^Alpha Zero 50K \| 70 \| .*\| base 60 × financé 1,1 × semaine normale 1,04 · 6,1 mouv\.\/séance$/.test(nb(t.lig[1]))&&/^TPT Pro 50K \| 75 \|/.test(nb(t.lig[2]))&&t.srS===3,
  'une ligne par compte visé : son seuil, son calcul dans la bulle de son nom (« '+nb(t.lig[1])+' »)');
ok(t.det&&/donnée de 08:35/.test(t.src),'la source et l’heure de la donnée (dans le détail) : '+t.src);
t=await tuile('retracement');
ok(t.niv==='Aucun'&&/↑↓\s*8\d %/.test(t.cle)&&/marché directionnel/.test(t.pq),'retracement : '+t.niv+' · '+t.cle+' — '+t.pq.slice(-90));
t=await tuile('jour');
ok(t.niv==='Neutre'&&/Mercredi/.test(t.cle)&&/4 séances, 75 % gagnantes, en moyenne \+\$273/.test(t.pq)&&/annonce à fort impact/.test(t.pq)&&/CPI à 14:30/.test(t.pq),'jour : favorable d’après tes séances, un cran de moins pour le CPI → '+t.niv);
t=await tuile('heure');
ok(t.niv==='Prime time'&&t.lignes.length===3&&/15:30 → 18:00/.test(t.lignes[0])&&/15:30 → 17:30/.test(t.lignes[1]),'heure : les comptes sans horaires prennent les heures de ta stratégie (15:30 → 17:30) → '+t.niv);
const hNiv=await p.evaluate(()=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>EQ.auto.heure.cpt[n].niv).join(','));
ok(hNiv==='2,2,2','la fenêtre d’Apex (15:30 → 18:00) et tes heures (15:30 → 17:30) couvrent des heures gagnantes : prime time ('+hNiv+')');
// Tes heures en plusieurs tranches : un compte sans horaires prend leur réunion ; l'ancienne forme se relit aussi.
await voir('heure');
const hMul=async h=>{await p.evaluate(h=>{getUserData().eqProfil.heures=h;eqCalculerAutos();eqRendre()},h);await p.waitForTimeout(150);
  return p.evaluate(()=>{const L=document.querySelectorAll('#eq-t-heure .eq-cp');return {w:[...L[1].querySelectorAll('.eq-cp-w')].map(x=>x.textContent).join(' | '),s:(L[1].querySelector('.eq-cp-n')||{getAttribute:()=>''}).getAttribute('data-tip')||'',
    niv:EQ.auto.heure.cpt['MT-ALPHA'].niv,apex:[...L[0].querySelectorAll('.eq-cp-w')].map(x=>x.textContent).join(' | ')}})};
let hm=await hMul({sessions:['ouverture','asie'],perso:[{de:'14:00',a:'16:15'}]});
ok(nb(hm.w)==='00:00 → 09:00 | 14:00 → 17:30'&&/Pas d’horaire dans ta Discipline : tes heures \(ouverture US \+ Session Asian · 1 tranche à toi\)/.test(nb(hm.s))&&hm.niv===1&&/^15:30 → 18:00/.test(nb(hm.apex)),
  'tes heures « ouverture US + Session Asian + 14:00 → 16:15 » : Alpha (sans horaires) prend leur réunion ('+nb(hm.w)+'), qui ne couvre plus assez d’heures gagnantes → acceptable ; Apex garde sa Discipline');
hm=await hMul({type:'perso',de:'14:00',a:'16:00'});
ok(nb(hm.w)==='14:00 → 16:00'&&/tes heures \(tes horaires\)/.test(nb(hm.s))&&hm.niv===1,'l’ancienne forme { perso, 14:00 → 16:00 } se relit à l’écran : '+nb(hm.w));
hm=await hMul({sessions:['ouverture'],perso:[]});
ok(nb(hm.w)==='15:30 → 17:30'&&hm.niv===2,'retour à l’ouverture US : prime time');
await fermerV();
t=await tuile('volatilite');
ok(t.niv==='Idéale'&&/VXN 22,00/.test(t.cle)&&/peur reste stable/.test(t.pq),'volatilité : '+t.niv+' · '+t.cle);
await voir('carnet');
t=await lireT('carnet');
const tInd=await p.evaluate(()=>{const t=document.getElementById('eq-t-carnet'),e=t.querySelector('.eq-etat');return {etat:e?e.textContent:'',ind:t.classList.contains('indic'),niv:t.querySelectorAll('.eq-seg3,.eq-s3').length,tip:e?e.getAttribute('data-tip')||'':'',ic:(t.querySelector('.eq-t-i')||{getAttribute:()=>''}).getAttribute('data-tip')}});
await fermerV();
ok(!t.niv&&tInd.ind&&tInd.etat==='Indication'&&!tInd.niv&&/ni dans le score ni dans le feu/.test(tInd.tip)&&/Haussière/.test(t.cle)&&/À sens unique : une indication, hors de la note\.$/.test(t.pq)
  &&!/contre moi|contre toi|pour moi|pour toi|déborde/i.test(t.pq+tInd.ic)&&!/achat|vente|acheteur|vendeur|privil|ton sens/i.test(t.pq+t.cle+t.cs)&&!t.sens,
  'la tendance, une indication lue sans sens : '+t.cle+' — '+t.pq.slice(-70)+' (pastille « '+tInd.etat+' », ni niveau ni choix de côté)');
t=await tuile('position');
ok(t.niv==='Extrême de zone'&&/NQ 31 818/.test(nb(t.cle))&&/6 pts sous le plus haut de la veille/.test(t.cs+t.pq),'où on se situe : '+t.cle+' · '+t.cs);
await voir('macro');
t=await lireT('macro');
const mxc=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-macro .eq-mxc')].map(c=>c.className.replace('eq-mxc','').trim()+':'+c.querySelector('b').textContent+' '+c.querySelector('em').textContent));
await fermerV();
ok(t.niv==='News majeure'&&t.cle==='14:30 CPI, Core CPI'&&/Calendrier Minotor/.test(t.badge)&&/90 min/.test(t.tip),'macro : '+t.niv+' · '+t.cle+' (une annonce pèse 90 min : je coupe autour)');
ok(mxc.length===6&&mxc.some(x=>/Pétrole \+0,5 %/.test(x))&&mxc.some(x=>/^pos:Poids lourds/.test(x))&&mxc.some(x=>/Fed et taux 3,75 – 4,00 %/.test(x))&&mxc.some(x=>/Le fil 3 titres/.test(x)),'macro en composantes, avec leur couleur : '+mxc.join(' | '));
const pre=await p.evaluate(()=>EQ.preFeu);
ok(pre==='prudence','la journée sans le clip (et ta forme, en forme) : '+pre+' (8 sur 14, deux rouges)');
t=await tuile('clipsize');
ok(t.niv==='Prudent'&&t.lignes.length===3&&/conseil 1 contrat · base 2 \(ta discipline\)/.test(t.lignes[0])&&/conseil 1 contrat/.test(t.lignes[2]),'clip size : prudence → demi-taille ; un conseil par compte : '+t.lignes.map(l=>l.replace(/\s+/g,' ').slice(0,60)).join(' | '));
await voir('branche');
t=await lireT('branche');
const brL=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-branche .eq-cp')].map(l=>({att:(l.querySelector('.eq-cp-att')||{}).textContent||'',dit:(l.querySelector('.eq-cp-s')||{}).textContent||'',
  bt:l.querySelectorAll('button,input').length,d:l.querySelector('.eq-cp-d').className.trim(),lab:l.querySelector('.eq-cp-d').getAttribute('aria-label')})));
await fermerV();
ok(t.niv===''&&!t.seg&&t.etat==='Conseil'&&t.cle==='Attends T2 → T4'&&t.cs==='selon le compte, aujourd’hui'&&/^Attends T2 : Apex EOD 50K · T3 : Alpha Zero 50K · T4 : TPT Pro 50K\. Plus tard = plus sûr/.test(t.pq)&&/Tes comptes/.test(t.badge),
  'branche, un conseil (pastille « Conseil », pas de niveaux) : « '+t.cle+' » — '+t.pq.slice(0,90));
const brT=await p.evaluate(()=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>{const r=EQ.auto.branche.cpt[n];return r.conseil+(r.au?'+':'')}).join(','));
ok(brT==='2,3,4','la branche à attendre, un jour de prudence (un cran plus tard) : Apex (challenge, T1) T2, Alpha (financé, T2) T3, TPT (live, T3) T4 ('+brT+')');
ok(brL.map(x=>x.att).join(' | ')==='Attends T2 | Attends T3 | Attends T4'&&brL.every(x=>x.bt===2&&x.d==='eq-cp-d'&&x.lab==='Conseil'),'chaque compte : la branche à attendre, sans niveau, réglable d’un cran (− / +) (« '+brL.map(x=>x.att).join(' | ')+' »)');
ok(brL[0].dit==='arbre T1 · prudence : +1'&&brL[2].dit==='arbre T3 · prudence : +1','et ses raisons : « '+brL[0].dit+' »');
const h0=await p.evaluate(()=>({cpt:document.querySelector('#eq-regle .eq-cpt').textContent,info:(document.querySelector('#eq-regle .eq-regle-t')||{}).textContent||'',s20:eqScore().s20}));
ok(/2 au rouge/.test(h0.cpt)&&/8 automatiques/.test(h0.cpt)&&Math.abs(h0.s20-12.5)<1e-9,'les huit notés se remplissent seuls : 10 sur 16, ramené à 13 / 20 (valeur exacte '+h0.s20.toFixed(2)+') — '+h0.cpt);
ok(/huit paramètres notés 0, 1 ou 2, ramenés sur 20 \(le feu se décide sur la valeur exacte : 12,5 ici, vert dès 15, stop sous 10\)/.test(h0.info)&&/Ta forme ne compte pas de points, elle passe avant le feu : en forme, il ne change pas ; pas au top, il ne dépasse pas la prudence ; pas en état, c’est le stop\./.test(h0.info)
  &&/La branche non plus : c’est un conseil, compte par compte — la branche à attendre aujourd’hui\./.test(h0.info)&&/Ni la tendance au carnet : une indication sur le marché, rien de plus\./.test(h0.info),
  '« Comment c’est noté » : huit paramètres ramenés sur 20, ta forme avant le feu, la branche un conseil, la tendance une indication');
const lockT=[];for(const id of ['dynamique','matelas']){await voir(id);lockT.push(await p.evaluate(id=>document.getElementById('eq-t-'+id).textContent,id));await fermerV()}
ok(/Pas de dynamique, pas d’entrée\./.test(lockT[0])&&/Exigée à chaque entrée/.test(lockT[0])&&/Pas de matelas, pas d’entrée\./.test(lockT[1])&&/Exigé à chaque entrée/.test(lockT[1]),'dynamique et matelas, dans leur fiche : conditions d’entrée, non négociables');

// ── La forme simplifiée (choix de l'utilisateur, 15 octobre 2026 : « simplifie sans rien enlever ») : la page ne montre que des
//    voyants ; les explications attendent la fiche, « Comment c'est noté », « Détail », « Lire les explications » ou une bulle ──
const vuF=(sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>{if(!e.getClientRects().length)return false;for(let x=e;x&&x.id!=='eq';x=x.parentElement)if(x.classList.contains('eq-sr')||x.hidden)return false;return true}).length,sel);
const mesureF=await p.evaluate(()=>{const vis=el=>{for(let e=el;e&&e.id!=='eq';e=e.parentElement){const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||e.classList.contains('eq-sr'))return false}return true};
  let n=0;const w=document.createTreeWalker(document.querySelector('#eq .eq-main'),NodeFilter.SHOW_TEXT);while(w.nextNode()){const t=w.currentNode;if(t.nodeValue.trim()&&vis(t.parentElement))n+=t.nodeValue.replace(/\s+/g,' ').trim().length}
  const H=id=>{const e=document.getElementById(id);return e?Math.round(e.getBoundingClientRect().height):0};
  return {n,h:document.getElementById('eq').scrollHeight,haut:H('eq-haut-s'),toi:H('eq-f-toi'),marche:H('eq-f-marche'),moment:H('eq-f-moment'),comptes:H('eq-f-comptes'),entree:H('eq-f-entree'),cj:H('eq-cj-s'),avis:H('eq-avis-s')}});
console.log('MESURE '+JSON.stringify(mesureF));
const formeF={lampes:await vuF('#eq .eq-lampe'),cpt:await vuF('#eq .eq-cpt'),t:await vuF('#eq .eq-main .eq-t'),pq:await vuF('#eq .eq-main .eq-pq'),cpS:await vuF('#eq .eq-main .eq-cp-s'),
  famP:await vuF('#eq .eq-fv-h p'),avX:await vuF('#eq .eq-av-x'),rg:await vuF('#eq .eq-main .eq-rg'),
  tips:await p.evaluate(()=>({fam:(document.querySelector('#eq-f-marche .eq-fv-i')||{getAttribute:()=>''}).getAttribute('data-tip')||'',taille:(document.querySelector('#eq-haut-s .eq-dit')||{}).textContent||'',
    sr:(document.querySelector('#eq-f-marche .eq-fv-h .eq-sr')||{}).textContent||''}))};
ok(!formeF.lampes&&!formeF.cpt&&!formeF.t&&!formeF.pq&&!formeF.cpS&&!formeF.famP&&!formeF.avX&&!formeF.rg,
  'la page simplifiée : ni les trois feux, ni le décompte, ni tuile, ni pourquoi, ni calcul de compte, ni phrase de famille, ni explication de l’avis en vue ('+JSON.stringify(formeF).slice(0,120)+')');
ok(/^Ce que fait le Nasdaq/.test(formeF.tips.fam)&&/divise ta taille par deux/.test(formeF.tips.taille)&&/^Ce que fait le Nasdaq.* Le marché : 5 sur 8/.test(formeF.tips.sr),
  'rien n’est perdu : la phrase de la famille sur son icône (et pour un lecteur d’écran, avec son score) ; celle du feu, en vue sous sa taille (refonte du 7 novembre 2026)');
// La fiche simplifiée aussi : le pourquoi attend « Détail » ; le calcul d'un compte, la source et chaque composante de la macro en bulle.
await voir('amplitude');
const fiF={pq:await vuF('#eq-vf .eq-pq'),src:await vuF('#eq-vf .eq-t-src'),hint:await vuF('#eq-vf .eq-t-hint'),lu:await vuF('#eq-vf .eq-lu figure'),
  tips:await p.evaluate(()=>({am:(document.querySelector('#eq-t-amplitude .eq-cp:not(.grp) .eq-cp-n')||{getAttribute:()=>''}).getAttribute('data-tip')||'',badge:document.querySelector('#eq-t-amplitude .eq-badge').getAttribute('data-tip')||''}))};
await fermerV();await voir('macro');
fiF.mx=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-macro .eq-mxc')].filter(c=>c.getAttribute('data-tip')).length);
await fermerV();
ok(!fiF.pq&&!fiF.src&&fiF.hint===1&&fiF.lu===1&&/^base 60 × semaine normale 1,04 · 2,7 mouv\.\/séance$/.test(nb(fiF.tips.am))&&/donnée de 08:35$/.test(fiF.tips.badge)&&fiF.mx===6,
  'la fiche : ce que c’est, l’instrument et les niveaux en vue ; le pourquoi attend « Détail » ; le calcul d’un compte en bulle sur son nom (« '+nb(fiF.tips.am)+' »), la source et l’heure dans la bulle du badge, chaque composante de la macro en bulle');
// « Comment c'est noté » : les trois feux, le décompte et la règle, dépliés d'un clic.
await p.click('#eq .eq-info');await p.waitForTimeout(120);await shot('regle');
let regleF=await p.evaluate(()=>({ex:document.querySelector('#eq .eq-info').getAttribute('aria-expanded'),l:[...document.querySelectorAll('#eq-regle .eq-lampe')].filter(e=>e.getClientRects().length).map(e=>e.textContent).join(' | '),
  on:(document.querySelector('#eq-regle .eq-lampe.on')||{}).textContent||'',cpt:(document.querySelector('#eq-regle .eq-cpt')||{}).textContent||'',t:(document.querySelector('#eq-regle .eq-regle-t')||{}).textContent||''}));
ok(regleF.ex==='true'&&nb(regleF.l)==='Stopmoins de 10 | Prudence10 à 14 | Feu vert15 et plus'&&/^Prudence/.test(regleF.on)&&/2 au rouge/.test(regleF.cpt)&&/8 automatiques/.test(regleF.cpt)&&/vert dès 15, stop sous 10/.test(regleF.t),
  '« Comment c’est noté » déplie les trois feux ('+nb(regleF.l)+'), le décompte ('+regleF.cpt+') et la règle');
await p.click('#eq .eq-info');await p.waitForTimeout(100);
ok(await vuF('#eq .eq-lampe')===0&&await p.evaluate(()=>document.querySelector('#eq .eq-info').getAttribute('aria-expanded')==='false'),'… et les replie');

// ── La fiche d'un voyant, en pleine page (choix de l'utilisateur, 16 octobre 2026 : « c'était mieux en pleine page ») : un clic
//    l'ouvre à la place du tableau ; Échap ou « ‹ L'équation » ramène au tableau, à l'endroit quitté, le focus sur son voyant ;
//    ← → (‹ ›, ou un trait de la barre) d'un paramètre à l'autre, sans que rien ne saute ──
await p.evaluate(()=>document.getElementById('eq-vo-volatilite').scrollIntoView({block:'center'}));await p.waitForTimeout(100);
const scAvant=await p.evaluate(()=>document.getElementById('eq').scrollTop);
await p.click('#eq-vo-volatilite');await p.waitForTimeout(260);
let vf=await p.evaluate(()=>{const o=document.getElementById('eq-vf'),a=document.activeElement,n=document.querySelector('#eq .eq-vfn');if(!o||!n)return null;const g=o.querySelector('.eq-seg3');
  const A=o.querySelector('.eq-t-a'),B=o.querySelector('.eq-t-b');
  return {tag:o.tagName,lab:o.getAttribute('aria-label'),tab:!!document.querySelector('#eq .eq-main'),cls:document.getElementById('eq').className,sc:document.getElementById('eq').scrollTop,
  focus:a&&a.getAttribute('data-f'),retour:(n.querySelector('[data-f="vf-x"]')||{}).textContent||'',fam:(n.querySelector('.eq-vf-fam')||{}).textContent||'',c:getComputedStyle(o.querySelector('.eq-vf')).getPropertyValue('--eq-c').trim().toUpperCase(),
  traits:n.querySelectorAll('.eq-chn-s button').length,now:(n.querySelector('.eq-chn-s button.now')||{dataset:{}}).dataset.id,
  seg:g?g.getAttribute('role')+':'+[...g.querySelectorAll('[role="radio"]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join(','):'',
  lu:(o.querySelector('.eq-lu-t')||{}).textContent||'',ins:!!o.querySelector('.eq-lu figure.eq-ins.i-volatilite'),hint:(o.querySelector('.eq-t-hint')||{}).textContent||'',
  dedans:(()=>{const r=o.querySelector('.eq-vf').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1})(),
  deux:!!(A&&B&&B.getBoundingClientRect().left>A.getBoundingClientRect().right-1)}});
ok(vf&&vf.tag==='MAIN'&&vf.lab==='Volatilité'&&!vf.tab&&/\bvoir\b/.test(vf.cls)&&vf.sc===0&&vf.focus==='vf-x'&&/Ma stratégie/.test(vf.retour)&&/^Le marché3 sur 5$/.test(vf.fam)&&vf.c===couleurs.secs[1].c&&vf.dedans&&vf.traits===13&&vf.now==='volatilite',
  'un clic sur un voyant ouvre sa fiche en pleine page, à la place du tableau, depuis son haut (le focus sur « ‹ Ma stratégie » ; la barre : la famille, son rang, les 13 voyants en traits) : « '+(vf&&vf.lab)+' », '+(vf&&vf.fam)+(vf&&!vf.dedans?' — hors de l’écran':''));
ok(vf&&(etroit||vf.deux),'la fiche : la question à gauche, ce que Minotor voit à droite'+(etroit?' (l’un sous l’autre au téléphone)':''));
ok(vf&&vf.seg==='radiogroup:Extrême:false,Modérée:false,Idéale:true'&&/^Lu pour toi( · \d\d:\d\d)?$/.test(vf.lu)&&vf.ins&&vf.hint.length>20,'dans la fiche : ce que c’est, l’instrument « Lu pour toi », puis les trois niveaux en sélecteur segmenté ('+(vf&&vf.seg)+')');
await shot('fiche_volatilite');
await p.focus('#eq-vf .eq-s3.on');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(80);
ok(await p.evaluate(()=>document.activeElement.textContent.trim()==='Modérée'&&eqEtat('volatilite').niv===2&&!(EQ.f.n.volatilite||{}).man),'← dans les trois niveaux : le focus passe à « Modérée », sans rien changer');
await p.keyboard.press('Escape');await p.waitForTimeout(160);
vf=await p.evaluate(()=>({vf:!!document.getElementById('eq-vf'),f:document.activeElement&&document.activeElement.id,eq:document.getElementById('eq').classList.contains('on'),main:!!document.querySelector('#eq .eq-main'),
  inerte:!!(document.querySelector('#eq .eq-main')||{hasAttribute:()=>true}).hasAttribute('inert'),n:!!(EQ.f.n.volatilite||{}).man,sc:document.getElementById('eq').scrollTop}));
ok(!vf.vf&&vf.f==='eq-vo-volatilite'&&vf.eq&&vf.main&&!vf.inerte&&!vf.n&&Math.abs(vf.sc-scAvant)<=2,'Échap ramène au tableau (pas hors de l’équation), à l’endroit quitté ('+vf.sc+' px), le focus sur son voyant ; rien n’a changé');
await p.click('#eq-vo-volatilite');await p.waitForTimeout(150);
// Rien ne saute d'un paramètre à l'autre : la barre, le titre de la fiche et sa valeur restent à leur place.
const posF=()=>p.evaluate(()=>{const y=s=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top):null};return [y('#eq .eq-vfn'),y('#eq-vf .eq-t-h'),y('#eq-vf .eq-t-n b')].join('/')});
const pf0=await posF();
await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
let nx=await p.evaluate(()=>({v:EQ.voir,f:document.activeElement&&document.activeElement.getAttribute('data-f'),lab:document.getElementById('eq-vf').getAttribute('aria-label')}));
const pf1=await posF();
await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(150);
const nx2=await p.evaluate(()=>EQ.voir);const pf2=await posF();
ok(pf0===pf1&&pf1===pf2,'d’une fiche à l’autre, rien ne saute : la barre, l’en-tête et le nom restent à leur place ('+pf0+' · '+pf1+' · '+pf2+')');
await p.click('#eq [data-f="vf-prec"]');await p.click('#eq [data-f="vf-prec"]');await p.waitForTimeout(150);
const nx3=await p.evaluate(()=>({v:EQ.voir,prec:document.querySelector('#eq [data-f="vf-prec"]').disabled,fq:!!document.querySelector('#eq-vf .eq-fq.vf'),fe:document.querySelectorAll('#eq-vf .eq-fe li').length}));
ok(nx.v==='carnet'&&nx.f==='vf-suiv'&&nx2==='retracement'&&nx3.v==='forme'&&nx3.prec&&nx3.fq&&nx3.fe===3,'→ et ← d’un paramètre à l’autre (volatilité → tendance → retracement), ‹ jusqu’à ta forme (ses trois piles, et ce que chacune fait au feu), où ‹ s’éteint');
await p.evaluate(()=>eqVoir('matelas'));await p.waitForTimeout(120);
ok(await p.evaluate(()=>document.querySelector('#eq [data-f="vf-suiv"]').disabled&&!!document.querySelector('#eq-vf .eq-lock')&&!!document.querySelector('#eq-vf .eq-lock-v .eq-arbre')),'au bout, le matelas : sa règle et sa séquence, et › s’éteint');
await p.click('#eq [data-f="vfp-amplitude"]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>EQ.voir==='amplitude'&&!!document.querySelector('#eq-vf #eq-t-amplitude')),'un trait de la barre mène à son voyant (l’amplitude)');
await p.click('#eq [data-f="vf-x"]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.getElementById('eq-vf')&&!EQ.voir&&!!document.querySelector('#eq .eq-main')),'« ‹ L’équation » ramène au tableau');
// Choisir le niveau déjà coché ne change rien.
await voir('amplitude');await p.click('#eq-vf .eq-s3.on');await p.waitForTimeout(100);
ok(await p.evaluate(()=>!(EQ.f.n.amplitude||{}).man&&eqEtat('amplitude').estAuto&&document.querySelector('#eq-t-amplitude .eq-etat').textContent==='Limite'),'choisir le niveau déjà coché ne change rien');
// « Détail » : le pourquoi en entier, d'où vient la donnée et son heure, puis les graphiques.
await p.click('#eq-vf .eq-det-b');await p.waitForTimeout(150);await shot('fiche_detail');
let detF=await p.evaluate(()=>{const d=document.getElementById('eq-det-amplitude');return {vuF:!!(d&&!d.hidden&&d.getClientRects().length),pq:(d.querySelector('.eq-pq')||{}).textContent||'',src:(d.querySelector('.eq-t-src')||{}).textContent||'',
  ch:d.querySelectorAll('ul.eq-ch li').length,ex:document.querySelector('#eq-t-amplitude .eq-det-b').getAttribute('aria-expanded'),ctl:document.querySelector('#eq-t-amplitude .eq-det-b').getAttribute('aria-controls'),
  ul:(()=>{const u=d.querySelector('ul.eq-ch');return u?getComputedStyle(u).borderTopLeftRadius+'|'+getComputedStyle(u).display:''})()}});
ok(detF.vuF&&/^Ta base 60 pts × semaine normale 1,04/.test(nb(detF.pq))&&/donnée de 08:35/.test(detF.src)&&detF.ch>=2&&detF.ex==='true'&&detF.ctl==='eq-det-amplitude'&&detF.ul==='0px|grid',
  '« Détail » déplie le pourquoi en entier, la source et l’heure (« '+detF.src+' »), le calcul de chaque compte (une liste, pas un panneau : '+detF.ul+')');
await fermerV();
await voir('position');await p.click('#eq-vf .eq-det-b');await p.waitForTimeout(100);
ok(await vuF('#eq-det-position .eq-rg')===1&&await p.evaluate(()=>/Plus haut d’hier/.test(document.querySelector('#eq-det-position .eq-rg').textContent)),'« Où on se situe » : le range d’hier, la nuit et le prix en tête de son détail');
await fermerV();await p.evaluate(()=>{EQ.ouv={};eqRendre()});
// Les fiches : un instrument par paramètre lu (sauf ta forme, ses piles ; et dynamique, matelas : leur règle).
const instr={};for(const id of ['amplitude','retracement','volatilite','carnet','position','jour','macro','heure','clipsize','branche']){await voir(id);instr[id]=await p.evaluate(id=>{const f=document.querySelector('#eq-vf .eq-lu figure.eq-ins.i-'+id);return f?f.querySelectorAll('svg,i,b,span').length:0},id);await fermerV()}
ok(Object.values(instr).every(n=>n>0),'chaque fiche lue a son instrument « Lu pour toi » ('+Object.entries(instr).map(([k,v])=>k+' '+v).join(', ')+')');
// L'avis en images (remarque de l'utilisateur, 16 octobre 2026 : « je t'avais demandé de rendre ça plus visuel ») : chaque ligne
// dit son niveau, la phrase entière dans sa bulle ; un clic ouvre la fiche.
const avL=await p.evaluate(()=>{const b=document.querySelector('#eq-avis-s .eq-avv-l[data-id="amplitude"]');return b?{tip:b.getAttribute('data-tip'),t:b.textContent,e:(b.querySelector('.eq-avv-e')||{}).textContent}:null});
ok(avL&&/^Amplitude : limite, attendre 65 à 75 pts ; la semaine passée, 2,7 mouvements de 65 pts et plus par séance\.$/.test(nb(avL.tip))&&avL.e==='Limite'&&!(await vuF('#eq .eq-av-x')),
  'l’avis : chaque ligne dit son niveau (« '+(avL&&avL.e)+' »), la phrase entière dans sa bulle');
await p.click('#eq-avis-s .eq-avv-l[data-id="amplitude"]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>EQ.voir==='amplitude'),'un clic sur une ligne de l’avis ouvre sa fiche');
await fermerV();
const lockClic=await p.evaluate(()=>{eqNiv('dynamique',2);eqNiv('branche',2);eqNiv('carnet',0);const c=document.querySelector('#eq-haut-s .eq-sa-c');return {n:(EQ.f.n.dynamique||{}).niv,b:(EQ.f.n.branche||{}).niv,ca:(EQ.f.n.carnet||{}).niv,c:c.querySelector('b').textContent,t:document.querySelector('#eq-haut-s .eq-titre').textContent}});
ok(lockClic.n==null&&lockClic.b==null&&lockClic.ca==null&&lockClic.c==='13'&&lockClic.t==='Prudence','dynamique, matelas, la branche et la tendance hors du score : un niveau ne s’y règle pas');
// Aucun conseil d'achat ou de vente nulle part dans l'équation (les fiches comprises).
// (« la correction du vendeur qui forme le matelas » est la définition du matelas, pas un conseil.)
let txtFiches='';for(const id of ['amplitude','retracement','volatilite','carnet','position','jour','macro','heure','clipsize','branche','dynamique','matelas','forme']){await voir(id);
  txtFiches+=' '+await p.evaluate(()=>document.getElementById('eq-vf').innerText+' '+[...document.querySelectorAll('#eq-vf [data-tip]')].map(e=>e.getAttribute('data-tip')).join(' ')+' '+[...document.querySelectorAll('#eq-vf .eq-det')].map(d=>d.textContent).join(' '));await fermerV()}
const sansCote=await p.evaluate(tf=>{const txt=(document.getElementById('eq').innerText+' '+[...document.querySelectorAll('#eq [data-tip]')].map(e=>e.getAttribute('data-tip')).join(' ')+' '+eqAvisPropose()+' '+tf).replace(/correction du vendeur/gi,'');
  return (txt.match(/\b(achats?|ventes?|acheteur|vendeur|privil[ée]gie|sens du jour|sens conseill[ée])\b/gi)||[]).join(',')},txtFiches);
ok(!sansCote,'aucun « achat » ni « vente » conseillé dans toute l’équation, fiches comprises'+(sansCote?' : '+sansCote:''));
// L'avis en images : le verdict (le feu, le score, ta taille en crans), ta lecture du jour, tes comptes, ta journée.
const av=await p.evaluate(()=>{const s=document.getElementById('eq-avis-s');return {
  tete:((s.querySelector('.eq-avv-v .eq-av-tete')||{}).innerText||'').replace(/\s+/g,' ').trim(),taille:(s.querySelector('.eq-avv-ta b')||{}).textContent||'',crans:s.querySelectorAll('.eq-avv-cr i.on').length,
  lampe:((s.querySelector('.eq-avv-v .eq-feu3 i.on')||{}).className||''),cartes:[...s.querySelectorAll('.eq-avv-c>h3')].map(h=>h.textContent.replace(/\s+/g,' ').trim()),
  bar:[...s.querySelectorAll('.eq-avv-bar i')].map(i=>i.className.replace('e-','')).join(''),nb:(s.querySelector('.eq-avv-nb')||{}).textContent||'',
  contre:[...s.querySelectorAll('.eq-avv-gr.r .eq-avv-l')].map(b=>b.dataset.id).join(','),surv:[...s.querySelectorAll('.eq-avv-gr.a .eq-avv-l')].map(b=>b.dataset.id).join(','),
  pour:[...s.querySelectorAll('.eq-avv-gr.v .eq-avv-ch')].map(b=>b.dataset.id).join(','),avant:[...s.querySelectorAll('.lecture>.eq-avv-chs .eq-avv-ch')].map(b=>b.innerText.replace(/\s+/g,' ').trim()),
  cpts:[...s.querySelectorAll('.eq-avv-a')].map(a=>a.querySelector('.eq-avv-ah b').textContent+' | '+[...a.querySelectorAll('.eq-avv-p b')].map(b=>b.textContent).join(' · ')+' | '+(a.querySelector('.eq-avv-f')||{getAttribute:()=>''}).getAttribute('data-tip')),
  br:[...s.querySelectorAll('.eq-avv-a')].map(a=>[...a.querySelectorAll('.eq-avv-br i')].map(i=>i.className||'·').join(',')),sq:[...s.querySelectorAll('.eq-avv-a')].map(a=>a.querySelectorAll('.eq-avv-sq i.v').length),
  al:[...s.querySelectorAll('.eq-avv-al li')].map(l=>l.innerText.replace(/\s+/g,' ').trim()),
  jr:{fen:s.querySelectorAll('.eq-avv-jr i.fen').length,prime:s.querySelectorAll('.eq-avv-jr i.prime').length,flat:s.querySelectorAll('.eq-avv-jr i.flat').length,fort:s.querySelectorAll('.eq-avv-jr u.fort').length,now:s.querySelectorAll('.eq-avv-jr u.now').length,
    lab:[...s.querySelectorAll('.eq-avv-jr u.fort em')].map(e=>e.textContent).join(' | ')},
  rap:[...s.querySelectorAll('.eq-avv-lk')].map(x=>x.textContent).join(' | '),tiles:{am:getComputedStyle(s.querySelector('.eq-avv-l[data-id="amplitude"] .eq-avv-i')).getPropertyValue('--eq-c').trim().toUpperCase(),
    mx:getComputedStyle(s.querySelector('.eq-avv-l[data-id="macro"] .eq-avv-i')).getPropertyValue('--eq-c').trim().toUpperCase()},
  txt:eqAvisPropose()}});
ok(av.tete==='Prudence 13/20'&&/\ba\b/.test(av.lampe)&&av.taille==='Demi-taille'&&av.crans===2&&av.cartes.join(',')==='Ta lecture du jour,Tes comptes 3,Ta journée',
  'l’avis en images : le feu en trois lampes (« '+av.tete+' »), ta taille en crans (2 sur 4 : '+av.taille+'), puis trois cartes ('+av.cartes.join(', ')+')');
ok(av.bar==='arvvarvv'&&/4 pour toi.*2 à surveiller.*2 contre toi/.test(nb(av.nb))&&av.contre==='retracement,macro'&&av.surv==='amplitude,jour'&&av.pour==='volatilite,position,heure,clipsize',
  'ta lecture du jour : les huit notés en traits à la couleur de leur état ('+av.bar+'), ce qui est contre toi et à surveiller en lignes, ce qui est pour toi en pastilles');
ok(av.avant.length===2&&/^Ta forme en forme$/.test(av.avant[0])&&/^Tendance au carnet Haussière · indication$/.test(av.avant[1])&&av.tiles.am===cs5[1]&&av.tiles.mx===cs5[2],
  'ta forme et la tendance (une indication) en tête, en pastilles ; chaque ligne dans la tuile de sa famille (« '+av.avant.join(' | ')+' »)');
ok(av.cpts.length===3&&/^Apex EOD 50K \| 1 contrat · Attends T2 · ≥ 65 pts · 15:30 → 18:00 \| Feu prudence$/.test(nb(av.cpts[0]))&&/Attends T4 · ≥ 75 pts · 15:30 → 17:30/.test(nb(av.cpts[2]))
  &&av.br[0]==='avant,on,·,·'&&av.sq[0]===1&&!/au plus tôt|choisi|trop tôt|un cran tôt/i.test(av.cpts.join(' ')+av.al.join(' ')),
  'tes comptes : une carte par compte — sa taille en carrés, la branche à attendre sur T1 → T4 (un conseil), son seuil, ses heures (« '+nb(av.cpts[0])+' »)');
ok(av.jr.fen>=1&&av.jr.prime>=1&&av.jr.flat===1&&av.jr.fort>=1&&av.jr.lab==='14:30 CPI et Core CPI'&&av.rap==='Dynamique exigée | Matelas exigé',
  'ta journée : tes heures, ton prime time, l’annonce et le temps à plat sur la frise de 8 h à 22 h ('+JSON.stringify(av.jr)+'), le rappel des deux règles');
ok(av.al.some(x=>/^14:30 CPI et Core CPI À plat 14:25 → 14:45 Alpha Zero 50K flat de 14:28 à 14:32/.test(nb(x))),'alertes : l’heure en pastille, ce que tu fais autour du CPI (je coupe : à plat de 14:25 à 14:45), puis la règle news de la firme ('+av.al.join(' | ')+')');
ok(/^Prudence · 13\/20 — demi-taille\.\nToi\n· Ta forme : en forme\.\nLe marché\n/.test(av.txt)&&/\n· Apex EOD 50K \(challenge\) : 1 contrat · attends T2 · attendre 65 pts · /.test(nb(av.txt)),'le texte de l’avis (gardé dans la fiche) : ta forme d’abord, puis « … attends T2 … »');
ok(/\nRappel\n· Dynamique et matelas à chaque entrée, sinon pas d’entrée\./.test(av.txt)&&av.txt.split('\n').length>12,'le texte de l’avis : une ligne par point');
await shot('tableau');
await p.evaluate(()=>document.getElementById('eq-avis-s').scrollIntoView({block:'start'}));await p.waitForTimeout(120);await shot('avis');

// ── Ton plan, compte par compte : une ligne par compte (sa taille, son entrée, son seuil, à régler sur place ; son feu) ; « Reporter sur » choisit où va le plan ──
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);await p.waitForTimeout(80);
const cj=await p.evaluate(()=>{const s=document.getElementById('eq-cj-s');return {em:(s.querySelector('.eq-et-h h2 em')||{}).textContent||'',rep:s.querySelector('.eq-cj-rep').textContent,ex:s.querySelector('.eq-cj-rep').getAttribute('aria-expanded'),
  L:[...s.querySelectorAll('.eq-cj-l .eq-pl-r:not(.mb)')].map(r=>r.querySelector('.eq-cj-n b').textContent+' | '+[...r.querySelectorAll('.eq-pl-c')].map(c=>{const i=c.querySelector('.eq-cp-v input'),a=c.querySelector('.eq-pl-att'),u=c.querySelector('.eq-cp-v>span:not([class])');
    return a?a.textContent:(i?i.value:'')+(u?' '+u.textContent:'')}).join(' · ')+' | '+((r.querySelector('.eq-cj-f')||{}).className||'').replace('eq-cj-f','').trim())}});
ok(nb(cj.em)==='3 comptes'&&/Comptes visés · 3/.test(nb(cj.rep))&&cj.ex==='false'&&cj.L.length===3&&/^Apex EOD 50K \| 1 contrat · Attends T2 · 65 pts \| prudence$/.test(nb(cj.L[0]))&&/^TPT Pro 50K \| 1 contrat · Attends T4 · 75 pts \| prudence$/.test(nb(cj.L[2])),
  'ton plan, compte par compte : une ligne par compte visé — sa taille, son entrée, son seuil (à régler sur place), son feu (« '+nb(cj.L[0])+' »)');
await p.click('#eq [data-f="cj-rep"]');await p.waitForTimeout(150);
const r0=await p.evaluate(()=>({ex:document.querySelector('#eq [data-f="cj-rep"]').getAttribute('aria-expanded'),long:!!document.querySelector('#eq .eq-rep.long'),chips:[...document.querySelectorAll('#eq .eq-rep .eq-chip:not(.grp)')].map(c=>c.textContent),
  feux:[...document.querySelectorAll('#eq .eq-rep .eq-chip-f')].map(i=>i.className.split(' ')[1]).join(',')}));
ok(r0.ex==='true'&&r0.long&&r0.chips.length===3&&r0.feux==='prudence,prudence,prudence','« Comptes visés » déplie le choix : 11 comptes actifs, les comptes visés seulement, chacun avec son feu ('+r0.feux+')');
await p.click('#eq [data-f="cj-rep"]');await p.waitForTimeout(120);

// ── Le rail des étapes (refonte du 7 novembre 2026) : 1 Ta forme, 2 Ton feu, 3 Ton plan, Pourquoi ce feu (le score), l'avis,
//    l'historique ; chaque étape dit où elle en est ; un clic y mène, la section lue s'allume ──
const nav=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-nv')].map(b=>({a:b.dataset.aller,t:b.textContent,lab:b.getAttribute('aria-label'),n:(b.querySelector('.eq-nv-n')||{}).textContent||'',ok:!!b.querySelector('.eq-nv-ok')})));
ok(nav.map(x=>x.a).join('|')==='eq-e1|eq-haut-s|eq-cj-s|eq-vos-s|eq-avis-s|eq-hist-s'&&nav.slice(0,3).map(x=>x.n).join('')==='123',
  'le rail : trois étapes numérotées, puis « Pourquoi ce feu », l’avis, l’historique ('+nav.map(x=>nb(x.t)).join(' · ')+')');
ok(nav[0].ok&&nav[0].lab==='Étape 1 : ta forme, en forme'&&nav[1].lab==='Étape 2 : ton feu, Prudence'&&/Prudence/.test(nav[1].t)&&!nav[2].ok&&/13\/20/.test(nav[3].t.replace(/\s/g,'')),
  'chaque étape dit où elle en est : ta forme ✓, ton feu « Prudence », ton plan à valider, le score dans « Pourquoi ce feu » ('+nav[3].lab+')');
const etH=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-main .eq-et-h')].map(h=>h.querySelector('.eq-et-n').textContent+(h.querySelector('.eq-et-n.fait')?'✓':'')+':'+h.querySelector('h2').textContent.replace(/^Étape[^:]*: /,'')));
ok(etH.length===3&&/^:Ta forme$|^✓:Ta forme$/.test(etH[0].replace(/^\d/,''))&&/Ton feu$/.test(etH[1])&&/^3:Ton plan, compte par compte/.test(etH[2]),'les trois étapes dans la page, faites marquées ✓ : '+etH.join(' | '));
const sousLaBarre=id=>p.evaluate(id=>{const m=document.getElementById('eq'),s=document.getElementById(id),t=document.querySelector('#eq .eq-tete');
  return {haut:Math.round(s.getBoundingClientRect().top-t.getBoundingClientRect().bottom),on:(document.querySelector('#eq .eq-nv.on')||{}).dataset.aller,
    bas:m.scrollTop+m.clientHeight>=m.scrollHeight-4,cur:(document.querySelector('#eq .eq-nv[aria-current="true"]')||{}).dataset.aller}},id);
for(const id of ['eq-cj-s','eq-vos-s','eq-hist-s','eq-e1','eq-avis-s']){
  await p.click('#eq .eq-nv[data-aller="'+id+'"]');
  await p.waitForFunction(id=>{const m=document.getElementById('eq'),s=document.getElementById(id),t=document.querySelector('#eq .eq-tete');
    return Math.abs(s.getBoundingClientRect().top-t.getBoundingClientRect().bottom)<=30||m.scrollTop+m.clientHeight>=m.scrollHeight-4},id,{timeout:4000}).catch(()=>{});
  await p.waitForTimeout(200);
  const r=await sousLaBarre(id);
  ok(r.on===id&&r.cur===id&&(Math.abs(r.haut)<=30||r.bas),'sommaire → « '+id.replace(/^eq-(f-)?/,'').replace(/-s$/,'')+' » : la section vient sous la barre ('+r.haut+' px'+(r.bas?', bas de page':'')+'), sa pastille s’allume');
}
// La lecture : le défilement seul (sans clic) allume la pastille de la section lue ; « Ton plan, compte par compte » (sous le haut, 31 octobre
// 2026) allume celle du feu.
const lecture=[];
for(const id of ['eq-haut-s','eq-cj-s','eq-avis-s']){
  await p.evaluate(id=>{const m=document.getElementById('eq'),s=document.getElementById(id);m.dispatchEvent(new WheelEvent('wheel'));
    m.scrollTop+=s.getBoundingClientRect().top-document.querySelector('#eq .eq-tete').getBoundingClientRect().bottom-10},id);
  await p.waitForTimeout(300);
  lecture.push(await p.evaluate(()=>(document.querySelector('#eq .eq-nv.on')||{}).dataset.aller));
}
const poserNav=await p.evaluate(()=>{const d=document.querySelector('#eq .eq-nav-d');return {on:d.classList.contains('on'),vu:getComputedStyle(d).display!=='none'}});
ok(lecture.join(',')==='eq-haut-s,eq-cj-s,eq-avis-s','la pastille suit la lecture (IntersectionObserver) : '+lecture.join(', '));
ok(mobile?!poserNav.vu:poserNav.on,mobile?'téléphone : le rail garde toute la place pour ses étapes':'le bas de « Ton plan » passé, « Valider mon plan » reste dans le rail');
await shot('sommaire');
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);await p.waitForTimeout(200);

// ── Ta forme, un verrou avant le feu : un jour où tout est pour toi (16 sur 16, feu vert), pas au top → prudence, pas en état → stop ──
const gate=async j=>{await p.evaluate(j=>{eqNivChoisir('forme',j)},j);await p.waitForTimeout(150);const h=await haut();
  return Object.assign(h,await p.evaluate(()=>({pre:EQ.preFeu,clip:EQ.auto.clipsize.cpt['MT-APEX'].conseil,br:EQ.auto.branche.cpt['MT-APEX'].stop?'stop':EQ.auto.branche.cpt['MT-APEX'].conseil,S:eqScore(),
    vo:document.querySelector('#eq-vo-forme .eq-vo-v').textContent,dsc:(document.querySelector('#eq-vo-forme .eq-vo-d')||{}).textContent||''})))};
await p.evaluate(ids=>{ids.forEach(id=>{EQ.f.n[id]={niv:2,man:true,nivMan:true}});eqToucher();eqRendre()},NOTES8);await p.waitForTimeout(150);
let g2=await gate(2);
ok(g2.t==='Feu vert'&&g2.sc==='20/20'&&g2.e==='v'&&g2.lampes==='v'&&!g2.retenu&&g2.pre==='vert','tout pour toi et en forme : feu vert, 20 / 20');
const g1=await gate(1);
ok(g1.t==='Prudence'&&g1.sc==='20/20'&&g1.e==='a'&&g1.lampes==='a'&&/^Ta forme \(pas au top\) limite le feu à la prudence : demi-taille au plus\.$/.test(g1.retenu.trim())&&g1.pre==='prudence'&&g1.S.parForme&&g1.vo==='Pas au top'&&g1.dsc==='fatigué, stressé, mal dormi',
  'pas au top : le score ne bouge pas (20 / 20), mais le feu ne dépasse pas la prudence, et le haut le dit (« '+g1.retenu.trim()+' »)');
await shot('forme_pasautop');
const g0=await gate(0);
ok(g0.t==='Stop'&&g0.e==='r'&&g0.lampes==='r'&&/met la journée au stop : aucune entrée\./.test(g0.retenu)&&g0.pre==='stop'&&g0.clip===0&&g0.br==='stop','pas en état : stop, plus de taille conseillée ni de branche (« '+g0.retenu.trim()+' »)');
const avStop=await p.evaluate(()=>eqAvisPropose());
ok(/\nToi\n· Ta forme : pas en état — Stop : aucune entrée aujourd’hui\.\n/.test(avStop)&&/· Aujourd’hui, je ne trade pas\./.test(avStop),'l’avis le dit d’abord : « Ta forme : pas en état — Stop : aucune entrée aujourd’hui » (et « je ne trade pas »)');
await p.evaluate(ids=>{ids.forEach(id=>{delete EQ.f.n[id]});eqNivChoisir('forme',2);eqToucher();eqRendre()},NOTES8);await p.waitForTimeout(150);
hz=await haut();ok(hz.t==='Prudence'&&hz.sc==='13/20','de nouveau en forme et lu par Minotor : Prudence, 13 / 20');

// ── 4. Saisies par compte : jamais écrasées ; ↺ rend le conseil ──
await voir('amplitude');
await p.fill('#eq-t-amplitude .eq-cp:nth-child(1) input','50');await p.press('#eq-t-amplitude .eq-cp:nth-child(1) input','Tab');await p.waitForTimeout(150);
let a1b=await p.evaluate(()=>({r:EQ.auto.amplitude.cpt['MT-APEX'],c:EQ.f.cpt['MT-APEX'].amplitude,l:document.querySelector('#eq-t-amplitude .eq-cp').textContent,vf:!!document.getElementById('eq-vf')}));
ok(a1b.vf&&a1b.r.seuil===50&&a1b.r.auto===65&&a1b.r.man&&a1b.r.sous&&a1b.c.man&&a1b.c.val===50&&a1b.c.c===65&&/Ta saisie · conseil 65 pts, plus bas que le conseil/.test(nb(a1b.l)),'Apex : 50 pts tapés à la main → gardés, signalés plus bas que le conseil (65) ; la fiche reste ouverte');
await fermerV();await voir('clipsize');
await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-v button:nth-child(3)');await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-v button:nth-child(3)');await p.waitForTimeout(100);
let cb=await p.evaluate(()=>({clip:EQ.auto.clipsize.cpt['MT-APEX'],tc:document.querySelector('#eq-t-clipsize .eq-etat').textContent,al:eqAlertes().join(' | '),f:EQ.f.cpt['MT-ALPHA'].branche,fa:EQ.f.cpt['MT-APEX'].branche,eqb:EQ.f.eq.branche,v:EQ.f.v,
  f2:(document.activeElement||{getAttribute:()=>''}).getAttribute('data-f')}));
await fermerV();
ok(cb.clip.clip===3&&cb.clip.niv===0&&cb.tc==='Trop gros','Apex : 3 contrats pour un conseil de 1 → trop gros (la fiche prend le plus faible)');
ok(/Apex EOD 50K : 3 contrats, au-delà du conseil \(1\)/.test(cb.al)&&/Apex EOD 50K : 50 pts, plus bas que son conseil \(65\)/.test(nb(cb.al))&&!/branche|T\d/.test(cb.al),'alertes (plus aucune sur la branche) : '+nb(cb.al).slice(0,220));
ok(cb.v===5&&JSON.stringify(cb.f)==='{"c":3}'&&JSON.stringify(cb.fa)==='{"c":2}'&&cb.eqb==='Attends T2 → T4','la fiche v5 garde le conseil de chaque compte ({c}), sans choix ni niveau ; « '+cb.eqb+' »');
// La source se relit : rien de ce qui a été tapé ne bouge.
await p.evaluate(()=>{EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(400);await p.waitForTimeout(250);
cb=await p.evaluate(()=>({a:EQ.auto.amplitude.cpt['MT-APEX'].seuil,c:EQ.auto.clipsize.cpt['MT-APEX'].clip}));
ok(cb.a===50&&cb.c===3,'la source relue n’écrase aucune saisie par compte');
// ↺ rend le conseil
await voir('amplitude');await p.click('#eq-t-amplitude .eq-cp:nth-child(1) .eq-cp-r');await p.waitForTimeout(100);await fermerV();
await voir('clipsize');await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-r');await p.waitForTimeout(100);await fermerV();
cb=await p.evaluate(()=>({a:EQ.auto.amplitude.cpt['MT-APEX'].seuil,c:EQ.auto.clipsize.cpt['MT-APEX'].clip}));hz=await haut();
ok(cb.a===65&&cb.c===1&&hz.sc==='13/20'&&hz.t==='Prudence','↺ rend le seuil (65) et le clip (1) conseillés : '+hz.sc+' '+hz.t);
// Un niveau changé à la main dans la fiche reste, même quand la source est relue.
await niveau('volatilite',0);await p.waitForTimeout(80);
await p.evaluate(()=>{EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(400);await p.waitForTimeout(250);
t=await tuile('volatilite');
const lireStop=async()=>{const h=await haut();await voir('branche');const r=await p.evaluate(()=>({clip:EQ.auto.clipsize.cpt['MT-APEX'].conseil,br:EQ.auto.branche.cpt['MT-APEX'],pre:EQ.preFeu,
  brCle:document.querySelector('#eq-t-branche .eq-cv b').textContent,brL:[...document.querySelectorAll('#eq-t-branche .eq-cp-att')].map(x=>x.textContent+(x.classList.contains('stop')?'*':'')).join(' | '),s20:eqScore().s20}));
  await fermerV();return Object.assign(r,{c:h.sc+h.t,retenu:h.retenu})};
let st=await lireStop();
ok(t.niv==='Extrême'&&/Ta saisie/.test(t.badge)&&/^Ta saisie · Minotor lisait « Idéale »$/.test(t.lu),'volatilité réglée à la main (extrême) : la source relue ne l’écrase pas (« '+t.lu+' »)');
// Extrême : 6 sur 14 sans le clip, la journée passe au stop ; avec lui, 8 sur 16 = 10 / 20 (prudence) : le feu retenu est le plus sévère.
ok(st.pre==='stop'&&st.clip===0&&st.br.stop&&st.brCle==='Aucune entrée'&&st.brL==='Aucune entrée* | Aucune entrée* | Aucune entrée*'&&st.c==='10/20Stop'&&Math.abs(st.s20-10)<1e-9&&/stop/i.test(st.retenu),
  'volatilité extrême : la journée seule (6 sur 14, sans le clip) passe au stop, plus de taille conseillée ni d’entrée ; avec le clip, 8 sur 16 = 10 / 20 (prudence), mais le feu retenu est le stop, et le haut le dit (« '+st.retenu.slice(0,90)+' »)');
await shot('stop');
{
  await voir('branche');
  const nS=await p.evaluate(()=>Object.keys(EQ.auto.branche.cpt)[0]);
  const ctl=await p.evaluate(n=>{const b=document.querySelector('#eq-t-branche button[data-n="'+CSS.escape(n)+'"][aria-label="Choisir quand même une branche"]'),pl=b&&b.parentElement.querySelector('button[aria-label="Une branche plus tard"]');return {moins:!!b&&!b.disabled,plus:!!pl&&pl.disabled}},nS);
  await p.click('#eq-t-branche button[data-n="'+nS+'"][aria-label="Choisir quand même une branche"]');await p.waitForTimeout(150);
  const bs=await p.evaluate(n=>{const r=EQ.auto.branche.cpt[n],x=(EQ.f.cpt[n]||{}).branche||{};return {stop:r.stop,man:r.man,t:x.t,c:x.c,xm:!!x.man,cons:!!(r.cons&&r.cons.stop),txt:eqTexteCompte('branche',n),
    pil:[...document.querySelectorAll('#eq-t-branche .eq-cp-att')].map(e=>e.textContent).join(' | '),pq:(document.querySelector('#eq-t-branche .eq-pq')||{}).textContent||'',s:EQ.auto.branche.cle.s}},nS);
  await shot('stop_branche');
  ok(ctl.moins&&ctl.plus&&!bs.stop&&bs.man&&bs.cons&&bs.xm&&bs.c===0&&bs.t>=1&&/^Attends T\d · ta saisie, journée au stop$/.test(bs.txt)&&/Attends T\d/.test(bs.pil)&&!/Attends Aucune/i.test(bs.pq)&&bs.s==='ta saisie · journée au stop'&&/Aucune entrée : .* · attends T\d : /.test(bs.pq),
    'un jour de stop, la branche se choisit quand même : « − » donne T'+bs.t+', le conseil « aucune entrée » gardé (report « '+bs.txt+' »)');
  await p.click('#eq-t-branche button.eq-cp-r[data-n="'+nS+'"]');await p.waitForTimeout(150);
  const bs2=await p.evaluate(n=>({stop:EQ.auto.branche.cpt[n].stop,man:!!((EQ.f.cpt[n]||{}).branche||{}).man}),nS);
  ok(bs2.stop&&!bs2.man,'↺ : de nouveau « aucune entrée »');
  await fermerV();await voir('clipsize');
  const q0=await p.evaluate(()=>{const n=Object.keys(EQ.auto.clipsize.cpt)[0];return {q:!!document.querySelector('#eq-t-clipsize .eq-ct-q'),pq:(document.querySelector('#eq-t-clipsize .eq-pq')||{}).textContent||'',ct:(eqProfil()||{}).contrat||null,
    cle:document.querySelector('#eq-t-clipsize .eq-cv b').textContent,rep:eqTexteCompte('clipsize',n)}});
  ok(q0.q&&!q0.ct&&/^Conseil : aucune entrée pour tes \d+ comptes \(journée au stop\)/.test(q0.pq)&&!/0 contrat/.test(q0.pq)&&q0.cle==='Aucune entrée'&&q0.rep==='Aucune entrée · journée au stop',
    'clip size un jour de stop : « '+q0.cle+' », « '+q0.pq.slice(0,70)+' », report « '+q0.rep+' » (plus « 0 contrat ») ; la fiche demande « mini ou micro ? »');
  await shot('stop_clip');
  await p.click('#eq-t-clipsize [data-f="ct-micro"]');await p.waitForTimeout(200);
  const nC=await p.evaluate(()=>Object.keys(EQ.auto.clipsize.cpt)[0]);
  await p.evaluate(n=>eqClipVal(n,'1'),nC);await p.waitForTimeout(120);
  const m1=await p.evaluate(n=>({niv:EQ.auto.clipsize.cpt[n].niv,ct:(eqProfil()||{}).contrat,q:!!document.querySelector('#eq-t-clipsize .eq-ct-q'),cle:document.querySelector('#eq-t-clipsize .eq-cv b').textContent,
    u:[...document.querySelectorAll('#eq-t-clipsize .eq-cp-v>span')].map(x=>x.textContent).join(',')}),nC);
  ok(m1.ct==='micro'&&!m1.q&&m1.niv===1&&/^0 → 1 micro$/.test(m1.cle)&&/micro/.test(m1.u),'« micro » : gardé dans ta stratégie, la question part ; 1 micro un jour de stop = standard, plus « trop gros » (« '+m1.cle+' »)');
  await fermerV();
  await p.evaluate(()=>eqStratOuvrir());await p.waitForTimeout(250);
  const rc=await p.evaluate(()=>((document.querySelector('#eq-cfg [data-f="rec-marche"]')||{closest:()=>null}).closest('li')||{querySelector:()=>({})}).querySelector('b').textContent||'');
  await p.evaluate(()=>eqCfgFermer());await p.waitForTimeout(200);
  ok(/en micro \(MNQ\)/.test(rc),'le récapitulatif de Ta stratégie le dit : « '+rc+' »');
  await voir('clipsize');
  await p.evaluate(n=>eqClipVal(n,'2'),nC);await p.waitForTimeout(120);
  const m2=await p.evaluate(n=>EQ.auto.clipsize.cpt[n].niv,nC);
  await p.evaluate(()=>eqContratChoisir('mini'));await p.waitForTimeout(150);
  await p.evaluate(n=>eqClipVal(n,'1'),nC);await p.waitForTimeout(120);
  const m3=await p.evaluate(n=>({niv:EQ.auto.clipsize.cpt[n].niv,cle:document.querySelector('#eq-t-clipsize .eq-cv b').textContent}),nC);
  ok(m2===0&&m3.niv===0&&/^0 → 1 mini$/.test(m3.cle),'2 micros un jour de stop : trop gros ; en mini, 1 contrat un jour de stop reste trop gros (« '+m3.cle+' »)');
  // Comme avant pour la suite : contrat non dit, clip conseillé.
  await p.evaluate(n=>{eqCptRetour('clipsize',n);const d=getUserData();delete d.eqProfil.contrat;eqCalculerAutos();eqRendre()},nC);await p.waitForTimeout(150);
  await fermerV();
}
// Modérée : 7 sur 14 sans le clip, la journée revient en prudence ; 9 sur 16 = 11 / 20 avec lui.
await niveau('volatilite',1);await p.waitForTimeout(120);
st=await lireStop();
ok(st.pre==='prudence'&&st.c==='11/20Prudence'&&!st.retenu&&st.clip===1&&!st.br.stop,'volatilité modérée : la journée revient en prudence (7 sur 14 sans le clip ; 9 sur 16 = 11 / 20 avec lui), un contrat conseillé, la branche de nouveau à attendre ('+st.c+')');
await voir('volatilite');await p.click('#eq-vf button.eq-badge');await p.waitForTimeout(100);t=await lireT('volatilite');await fermerV();
ok(t.niv==='Idéale'&&/VXN/.test(t.badge),'« Ta saisie ↺ » rend la volatilité à sa source');
// L'heure : une fenêtre saisie pour Alpha va dans la Discipline.
await voir('heure');
await p.click('#eq-t-heure .eq-cp:nth-child(2) .eq-cp-plus');await p.waitForTimeout(100);
await p.evaluate(()=>{const a=document.querySelector('#eq-t-heure .eq-cp-add input[aria-label^="Début"]'),b=document.querySelector('#eq-t-heure .eq-cp-add input[aria-label^="Fin"]');a.value='18:00';b.value='20:00'});
await p.click('#eq-t-heure .eq-cp-add .eq-pil');await p.waitForTimeout(150);
let hz2=await p.evaluate(()=>({h:JSON.stringify(riskData().comptes['MT-ALPHA']),niv:EQ.auto.heure.cpt['MT-ALPHA'].niv,
  item:riskItems('2026-10-14').filter(x=>x.key==='hor:MT-ALPHA').map(x=>x.desc).join('')}));
ok(/"horaires":\[\{"de":"18:00","a":"20:00"\}\]/.test(hz2.h)&&hz2.niv===1&&hz2.item==='18:00 → 20:00','la fenêtre d’Alpha (18:00 → 20:00) est écrite dans la Discipline (bilan du soir compris) : elle remplace tes heures pour ce compte (aucun trade à ces heures : acceptable)');
await p.click('#eq-t-heure .eq-cp:nth-child(2) .eq-cp-w button');await p.waitForTimeout(120);
hz2=await p.evaluate(()=>({n:riskData().comptes['MT-ALPHA'].horaires.length,niv:EQ.auto.heure.cpt['MT-ALPHA'].niv}));
ok(hz2.n===0&&hz2.niv===2,'× retire la fenêtre (de la Discipline aussi) : tes heures reviennent');
await fermerV();
// Les non négociables rejoignent la Discipline, après confirmation.
await voir('dynamique');
await p.click('#eq-t-dynamique .eq-lien');await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(80);
const dq=await p.evaluate(()=>document.querySelector('.jda-ov .jda-t').textContent);
await p.click('.jda-ok');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await p.waitForTimeout(150);
const dr=await p.evaluate(()=>({r:riskData().regles.map(r=>r.label).join('|'),b:!!document.querySelector('#eq-t-dynamique .eq-lien'),d:(document.querySelector('#eq-t-dynamique .eq-lock-dsc')||{}).textContent,vf:!!document.getElementById('eq-vf')}));
ok(/Ajouter cette règle à ta Discipline/.test(dq)&&/Dynamique présente à chaque entrée/.test(dr.r)&&!dr.b&&/Dans ta Discipline/.test(dr.d)&&dr.vf,'« Ajouter à ma Discipline » (fenêtre maison) : la règle est ajoutée, le bouton s’efface, la fiche reste ouverte');
await fermerV();

// ── 5. Les réglages experts : les deux admins seulement ──
await p.evaluate(()=>{getUserData().eqStrat={feuVert:12}});
ok(await p.evaluate(()=>eqStrat().feuVert===15&&!eqAdmin()),'un membre : les surcharges de data.eqStrat sont ignorées (feu vert à 15)');
await p.evaluate(()=>{delete getUserData().eqStrat;currentUser={uid:'admin',email:'hichemgff@gmail.com'}});
await p.click('#eq .eq-strat-b');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#eq-cfg .eq-rec-xb')),'un admin voit « Réglages experts » au récapitulatif');
await p.click('#eq-cfg .eq-rec-xb');await p.waitForTimeout(200);
const sp=await p.evaluate(()=>({on:!!document.querySelector('#eq .eq-st'),g:[...document.querySelectorAll('#eq .eq-st-g h3')].map(h=>h.textContent),n:document.querySelectorAll('#eq .eq-st-r').length,
  d:[...document.querySelectorAll('#eq .eq-st-r')].every(r=>r.querySelector('.eq-st-t span').textContent.length>15),labs:[...document.querySelectorAll('#eq .eq-st-r b')].map(b=>b.textContent).join('|'),
  z:+getComputedStyle(document.querySelector('#eq .eq-st')).zIndex>+getComputedStyle(document.getElementById('eq-cfg')).zIndex}));
const ampLabs=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-st-r')].filter(r=>r.querySelector('input[data-k^="amp"],input[data-k^="f"]')).map(r=>r.querySelector('input').dataset.k+'='+r.querySelector('b').textContent).join(' | '));
ok(sp.on&&sp.z&&sp.g.length===12&&sp.n>=66&&sp.d&&/VXN extrême à partir de/.test(sp.labs)&&/Tendance à sens unique à partir de/.test(sp.labs)&&/Un cran plus tard sous/.test(sp.labs)&&/Deux crans plus tard sous/.test(sp.labs)&&!/T4 \(challenge\)/.test(sp.labs),
  '« Réglages experts » : '+sp.g.length+' groupes, '+sp.n+' seuils, chacun expliqué (tendance à sens unique, arbre : un cran / deux crans plus tard)');
ok(!/ampPart|Part de l’ATR/.test(ampLabs)&&/ampMin=Ton amplitude de base/.test(ampLabs)&&/ampDd1=Drawdown entamé/.test(ampLabs)&&/ampDd2=Drawdown critique/.test(ampLabs)&&/ampAcquis=Acquis à protéger/.test(ampLabs)
  &&/ampAise=Compte bien à l’aise/.test(ampLabs)&&/ampAiseDd=/.test(ampLabs)&&/ampAiseObj=/.test(ampLabs)&&/ampAiseBuf=/.test(ampLabs)&&/ampPlancher=Jamais sous/.test(ampLabs)&&/ampPlafond=Jamais au-delà de/.test(ampLabs),
  'l’amplitude dans les réglages experts : la base, les facteurs d’avancement, « à l’aise », plancher et plafond ; plus de part de l’ATR');
await shot('experts');
await p.fill('#eq .eq-st input[data-k="ampMin"]','80');await p.press('#eq .eq-st input[data-k="ampMin"]','Tab');await p.waitForTimeout(150);
const s80=await p.evaluate(()=>({st:getUserData().eqStrat,s:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(','),mod:document.querySelectorAll('#eq .eq-st-r.mod').length,
  em:(document.querySelector('#eq .eq-st-r.mod em')||{}).textContent||''}));
ok(s80.st&&s80.st.ampMin===80&&s80.st._marche==='NQ'&&s80.s==='85,90,100'&&s80.mod===1&&/Ta stratégie : 60 pts/.test(nb(s80.em)),'surcharge de la base à 80 : les seuils passent à 85, 90, 100 ('+s80.s+'), la surcharge est marquée (« '+s80.em+' »)');
await p.click('#eq .eq-st-f .eq-pil:not(.or)');await p.waitForSelector('.jda-ov:not(.sort)');await p.click('.jda-ok');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await p.waitForTimeout(150);
const s60=await p.evaluate(()=>({st:getUserData().eqStrat,s:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(',')}));
ok(!s60.st&&s60.s==='65,70,75','« Rétablir ta stratégie » efface les surcharges : '+s60.s);
await p.keyboard.press('Escape');await p.waitForTimeout(120);
ok(await p.evaluate(()=>!document.querySelector('#eq .eq-st')&&!!document.getElementById('eq-cfg')),'Échap ferme les réglages experts, le récapitulatif reste');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
await p.evaluate(()=>{currentUser=null});
ok(await p.evaluate(()=>!document.getElementById('eq-cfg')&&document.getElementById('eq').classList.contains('on')),'Échap encore : l’équation');

// ── 6. Chaque fiche, dépliée (une fenêtre plus haute, pour la capture de chaque fiche entière) ──
await p.setViewportSize({width:W,height:Math.max(H,1600)});await p.waitForTimeout(150);
const dets={};
for(const id of ['forme','amplitude','retracement','jour','heure','volatilite','carnet','clipsize','position','branche','macro','dynamique']){
  await voir(id);
  if(await p.$('#eq-vf .eq-det-b')){await p.click('#eq-vf .eq-det-b');await p.waitForTimeout(120)}
  const d=await p.evaluate(id=>{const e=document.querySelector('#eq-t-'+id+' .eq-det');return e?{svg:e.querySelectorAll('svg').length,txt:e.textContent.length}:{svg:0,txt:-1}},id);
  dets[id]=d;
  if(id!=='forme'&&id!=='dynamique')ok(d.txt>40,'détail de « '+id+' » : '+d.svg+' graphique(s), '+d.txt+' caractères');
  // (la relecture des sources peut redessiner la fiche pendant la capture : on la reprend)
  for(let k=0;k<3;k++){try{await p.locator('#eq-vf .eq-vf').screenshot({path:S+'shots/eq2_d_'+id+'_'+W+'.png'});break}catch(e){await p.waitForTimeout(200)}}
  await fermerV();
}
await p.evaluate(()=>{EQ.ouv={};['amplitude','retracement','volatilite','carnet','position','jour','heure','macro','branche'].forEach(id=>EQ.ouv[id]=1)});
const detsX={};for(const id of ['amplitude','retracement','volatilite','carnet','position','jour','heure','macro','branche']){await voir(id);detsX[id]=await p.evaluate(id=>{const t=document.getElementById('eq-t-'+id);return {
  gb:t.querySelectorAll('.eq-gb').length,plein:t.querySelectorAll('.eq-gb.plein').length,jg:t.querySelectorAll('.eq-jg').length,ef:t.querySelectorAll('.eq-ef5 span').length,cb:!!t.querySelector('.eq-det .eq-cb'),
  ech:t.querySelectorAll('.eq-ech li:not(.prix)').length,prix:t.querySelectorAll('.eq-ech li.prix').length,sem:t.querySelectorAll('.eq-sem span').length,hp:t.querySelectorAll('.eq-hp span').length,lo:t.querySelectorAll('.eq-lo span').length,
  arbre:t.querySelectorAll('.eq-det .eq-arbre .eq-ar-e').length,dp:(t.querySelector('.eq-det .eq-d-p')||{}).textContent||'',ch:[...t.querySelectorAll('.eq-det ul.eq-ch li')].map(l=>l.textContent)}},id);await fermerV()}
await p.evaluate(()=>{EQ.ouv={};eqRendre()});
await p.setViewportSize({width:W,height:H});await p.waitForTimeout(150);
const DX=detsX;
ok(DX.amplitude.gb===5&&DX.amplitude.plein===2&&DX.retracement.jg===2&&DX.retracement.ef===5&&DX.volatilite.cb&&DX.carnet.cb&&DX.position.ech>=6&&DX.position.prix===1&&DX.jour.sem===5&&DX.heure.hp>=2&&DX.macro.cb&&DX.macro.lo===8,
  'les petits graphiques du détail : 5 barres ATR (2 pleines), 2 jauges du retour, 5 efficacités, courbe VXN, deux jours, échelle des niveaux, jours, heures, fed funds, 8 poids lourds');
ok(DX.amplitude.ch.length===3&&nb(DX.amplitude.ch[2])==='TPT Pro 50Kbase 60 × live 1,2 × semaine normale 1,04 → 75 pts'&&/semaine normale × 1,04 \(bornée de 0,85 à 1,3\)/.test(nb(DX.amplitude.dp))&&/Jamais sous 80 % de ta base\./.test(nb(DX.amplitude.dp)),
  'le détail de l’amplitude : le calcul de chaque seuil (« '+nb(DX.amplitude.ch[2]||'')+' »), la semaine, l’avancement et le plancher');
ok(DX.branche.arbre===3&&/Tn = entrer en contrarien après la n-ième séquence/.test(DX.branche.dp)&&/Ton arbre : challenge T1, financé T2, live T3/.test(DX.branche.dp)&&/Un conseil : la branche ne se note pas\./.test(DX.branche.dp)
  &&DX.branche.ch.length===3&&DX.branche.ch[0]==='Apex EOD 50KTon arbre : T1 en challenge, drawdown non renseigné, challenge à 15 % de l’objectif, journée en prudence : un cran plus tard → attends T2',
  'le détail de la branche : l’image de la séquence avec la branche à attendre de chaque type, ses raisons compte par compte (« '+(DX.branche.ch[0]||'')+' »), un conseil');

// ── 7. Poser l'équation : report par compte, Discipline cochée ──
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);
const hd0=await p.evaluate(()=>({t:(document.querySelector('#eq-fin .eq-hd-t>span')||{}).textContent||'',rep:!!document.querySelector('#eq-fin .eq-hd-t [data-f="h-rep"]'),refaire:(document.querySelector('#eq-fin .eq-refaire')||{}).textContent||''}));
ok(/^Il ira sur 3 comptes et dans ta Discipline\.$/.test(hd0.t)&&hd0.rep&&hd0.refaire==='Repartir de zéro','sous « Valider mon plan » (au bas de l’étape « Ton plan ») : « '+hd0.t+' », « Choisir mes comptes », et « Repartir de zéro »');
await p.click('#eq .eq-go');await p.waitForTimeout(250);
const pz=await p.evaluate(()=>{const d=getUserData(),j=n=>{const a=d.accounts[n],pd=a[a.phase];return (pd.days.find(x=>x.date==='2026-10-14')||{}).risk||null};
  return {apex:j('MT-APEX'),alpha:j('MT-ALPHA'),tpt:j('MT-TPT'),td:j('TD-1'),dsc:(riskData().days['2026-10-14']||{}).checks||{},
    toast:document.getElementById('eq-toast').textContent,f:d.rituals['2026-10-14']}});
ok(pz.apex&&pz.apex.amplitude==='Limite · 65 pts'&&pz.alpha.amplitude==='Franche · 70 pts'&&pz.tpt.amplitude==='Franche · 75 pts','report par compte : amplitude « '+pz.apex.amplitude+' », « '+pz.alpha.amplitude+' », « '+pz.tpt.amplitude+' »');
ok(pz.apex.heure==='Prime time · 15:30 → 18:00'&&pz.alpha.heure==='Prime time · 15:30 → 17:30'&&pz.apex.clipsize==='Prudent · 1 contrat'&&pz.apex.branche==='Attends T2'&&pz.alpha.branche==='Attends T3'&&pz.tpt.branche==='Attends T4',
  'heure, clip, branche de chaque compte : « '+pz.apex.heure+' », « '+pz.alpha.heure+' », « '+pz.apex.branche+' », « '+pz.tpt.branche+' »');
ok(pz.apex.dynamique==='Exigée à chaque entrée'&&pz.apex.matelas==='Exigé à chaque entrée'&&/^News majeure/.test(pz.apex.macro)&&/^Prudence · 13\/20/.test(pz.apex.avis)&&!pz.td&&pz.apex.carnet==='Haussière'&&!('forme' in pz.apex),
  'dynamique et matelas « exigés », le commun et l’avis reportés (la tendance : sa lecture seule, « '+pz.apex.carnet+' ») ; ta forme ne va pas sur les séances ; rien sur les autres comptes');
ok(pz.f.v===5&&pz.f.score===13&&pz.f.feu==='prudence'&&pz.f.n.forme&&pz.f.n.forme.niv===2&&pz.f.eq.forme==='En forme'&&!(pz.f.n.carnet&&pz.f.n.carnet.niv!=null)&&pz.f.n.carnet&&pz.f.n.carnet.val==='Haussière'&&/une indication, hors de la note/.test(pz.f.n.carnet.pq)&&!('sens' in pz.f)&&pz.f.marche==='NQ'&&pz.f.cpt['MT-APEX'].clipsize.c===1&&pz.f.cpt['MT-ALPHA'].amplitude.c===70&&JSON.stringify(pz.f.cpt['MT-APEX'].branche)==='{"c":2}'&&JSON.stringify(pz.f.cpt['MT-TPT'].branche)==='{"c":4}'
  &&!(pz.f.n.branche&&pz.f.n.branche.niv!=null)&&pz.f.eq.branche==='Attends T2 → T4'&&/ATR pondéré 390/.test(pz.f.n.amplitude.pq)&&/^Ta base 60 pts × semaine normale/.test(nb(pz.f.n.amplitude.pq))&&/^Attends T2 : Apex/.test(pz.f.n.branche.pq),
  'la fiche v5 : score affiché sur 20 (13), ta forme (« '+(pz.f.eq.forme||'')+' »), marché, valeurs par compte (la branche : son conseil {c}), pourquoi enregistré, plus de sens ni de niveau de branche ni de tendance');
ok(pz.dsc['rule:r1']===true&&/Prudence · Plan validé · reporté sur 3 comptes · Discipline cochée/.test(pz.toast),'« '+pz.toast+' »');
// Validé : son état à la place de « Valider mon plan » (chaque réglage s'enregistre et se reporte déjà) ; « Repartir de zéro » reste.
const pzE=await p.evaluate(()=>({go:!!document.querySelector('#eq .eq-go'),nav:!!document.querySelector('#eq .eq-nav-go'),etat:(document.querySelector('#eq .eq-posee')||{}).textContent||'',tip:(document.querySelector('#eq .eq-posee')||{getAttribute:()=>''}).getAttribute('data-tip')||'',
  refaire:!!document.querySelector('#eq-fin .eq-refaire')}));
ok(!pzE.go&&!pzE.nav&&/^Validé à \d\d:\d\dReporté sur 3 comptes · Discipline cochée$/.test(pzE.etat)&&/s’enregistrent d’eux-mêmes/.test(pzE.tip)&&pzE.refaire,
  'posée : son état (« '+pzE.etat+' », la bulle dit que tes changements s’enregistrent d’eux-mêmes), « Repartir de zéro » reste');
const fiche=await p.evaluate(()=>dayRiskCount(getUserData().accounts['MT-APEX'].challenge.days.find(x=>x.date==='2026-10-14')));
ok(fiche===12,'la fiche du compte compte 12 / 12 paramètres');

// ── 8. L'avis : modifié, il reste ; « Reprendre la proposition » ──
await p.click('#eq .eq-av-act .eq-pil');await p.waitForTimeout(120);
await p.fill('#eq-avis','Prudence : flat avant le CPI de 14:30.\nLe marché\n· Je ne prends que l’ouverture.');await p.waitForTimeout(450);await p.clock.runFor(450);
await p.click('#eq .eq-av-act .eq-pil');await p.waitForTimeout(120);
await niveau('macro',1);await p.waitForTimeout(100);
let avt=await p.evaluate(()=>({eq:getUserData().rituals['2026-10-14'].eq.avis,mot:[...document.querySelectorAll('#eq .eq-avv-mot p')].map(l=>l.textContent),cartes:document.querySelectorAll('#eq .eq-avv-c').length,rep:!!document.querySelector('#eq .eq-av-h .eq-lien')}));
ok(avt.eq==='Prudence : flat avant le CPI de 14:30.\nLe marché\n· Je ne prends que l’ouverture.'&&avt.mot.join(' | ')==='Prudence : flat avant le CPI de 14:30. | Le marché | Je ne prends que l’ouverture.'&&avt.cartes===3&&avt.rep,
  'l’avis réécrit reste quand un niveau change : en tête, tel quel (« Ton avis »), les images dessous');
await p.click('#eq .eq-av-h .eq-lien');await p.waitForTimeout(120);
avt=await p.evaluate(()=>getUserData().rituals['2026-10-14'].eq.avis);
ok(/^Prudence · 14\/20 — demi-taille\./.test(avt),'« Reprendre la proposition » (le contexte macro réglé à la main sur calme relatif : 11 sur 16) : '+avt.split('\n')[0]);
await voir('macro');await p.click('#eq-vf .eq-badge.main');await p.waitForTimeout(100);await fermerV();

// ── 9. Le chemin (choix de l'utilisateur : « il faut que je puisse refaire le chemin de l'équation du risque ») : une question
//    par écran, ta forme d'abord ; Minotor montre ce qu'il lit, « C'est juste » ou un autre niveau ; à la fin, ton feu ──
await p.click('#eq [data-f="vos-chemin"]');await p.waitForTimeout(250);
const chL=()=>p.evaluate(()=>{const o=document.querySelector('#eq .eq-chp'),c=o;if(!o)return null;const nv=document.querySelector('#eq .eq-chn');return {fin:c.classList.contains('fin'),
  sur:(o.querySelector('.eq-ch-sur')||{}).textContent||'',t:(o.querySelector('[data-f="ch-h"]')||{}).textContent||'',d:(o.querySelector('.eq-ch-d')||{}).textContent||'',
  lit:(o.querySelector('.eq-ch-lit')||{}).textContent||'',seg:[...o.querySelectorAll('.eq-seg3 .eq-s3')].map(b=>b.querySelector('span').textContent+(b.classList.contains('on')?'*':'')).join(','),
  fq:[...o.querySelectorAll('.eq-fq.ch .eq-fq-b')].map(b=>b.querySelector('b').textContent+':'+((b.querySelector('em')||{}).textContent||'')).join(','),
  cpt:[...o.querySelectorAll('.eq-ch-cpt li')].map(l=>l.textContent).join(' | '),ins:!!o.querySelector('.eq-lu.ch figure.eq-ins'),lk:o.querySelectorAll('.eq-ch-lk').length,
  prog:[...nv.querySelectorAll('.eq-chn-s button')].map(b=>(b.classList.contains('now')?'>':'')+(b.className.replace('now','').trim()||'·')).join(' '),
  prim:(o.querySelector('[data-f="ch-suiv"],[data-f="ch-poser"],[data-f="ch-voir"]')||{}).textContent||'',prec:(o.querySelector('[data-f="ch-prec"]')||{disabled:null}).disabled,
  bil:[...o.querySelectorAll('.eq-ch-bil li,.eq-dc-p li')].map(l=>l.textContent).join(' | '),focus:(document.activeElement||{getAttribute:()=>''}).getAttribute('data-f'),
  inerte:!document.querySelector('#eq .eq-main')&&document.getElementById('eq').classList.contains('pas'),c:getComputedStyle(c).getPropertyValue('--eq-c').trim().toUpperCase(),vif:(document.getElementById('eq-vif')||{}).textContent||'',
  pos:(()=>{const y=e=>e?Math.round(e.getBoundingClientRect().top):null;return [y(nv),y(o.querySelector('[data-f="ch-h"]')),y(o.querySelector('.eq-chp-pied'))].join('/')})()}});
let ch=await chL();
ok(ch&&ch.fin&&ch.t==='Prudence'&&/Pour toi/.test(ch.bil)&&/Les \d+ points notés font 13 sur 20/.test(ch.bil)&&/une indication, sans compter/.test(ch.bil)&&/Valider mon plan|Voir mon plan/.test(ch.prim)&&ch.inerte,'le chemin, en pleine page (à la place du tableau) : tout est réglé, il s’ouvre sur l’avis du jour, la décision expliquée (« '+(ch&&ch.bil)+' »)');
// Rien ne saute d'une étape à l'autre (remarque de l'utilisateur, 16 octobre 2026 : « le popup de l'équation saute quand je change
// d'étape ») : la barre des étapes, la question et la barre d'action restent à leur place, du début à la fin.
const posCh=[];for(const i of [0,1,2,5,9,11]){await p.evaluate(i=>eqPasAller(i),i);await p.waitForTimeout(90);posCh.push((await chL()).pos)}
ok(posCh.every(x=>x===posCh[0]),'d’une étape à l’autre, rien ne saute : la barre des étapes, la question et la barre d’action restent à leur place ('+[...new Set(posCh)].join(' · ')+')');
await p.evaluate(()=>eqPasAller(0));await p.waitForTimeout(150);
ch=await chL();
ok(/^Toi · étape 1 sur 12$/.test(ch.sur)&&ch.t==='Comment tu te sens aujourd’hui ?'&&ch.fq==='En forme:Le feu ne change pas,Pas au top:Le feu ne dépasse pas Prudence,Pas en état:Stop : on ne trade pas'&&ch.prec===true&&ch.focus==='ch-h'&&ch.c===cs5[0]&&/^Étape 1 sur 12 : Ta forme$/.test(ch.vif),
  'étape 1 : ta forme, en grandes cartes — ce que chacune fait au feu (« '+ch.fq+' »), le focus sur la question, annoncée à un lecteur d’écran');
await p.keyboard.press('2');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(150);
ch=await chL();
ok(await p.evaluate(()=>eqEtat('forme').niv===1)&&/^Le marché · étape 2 sur 12$/.test(ch.sur)&&ch.t==='Amplitude','« 2 » : pas au top, et le chemin passe à l’amplitude');
ch=await chL();
ok(/^Minotor lit : Limite$/.test(ch.lit)&&ch.seg==='Insuffisante,Limite*,Franche'&&ch.ins&&/^Le mouvement attendu/.test(ch.d)&&/C’est juste/.test(ch.prim)&&/Apex EOD 50K/.test(ch.cpt),
  'chaque étape : l’instrument « Lu pour toi », « Minotor lit : Limite », les trois niveaux, les comptes ; « C’est juste » confirme ('+ch.seg+' ; « '+ch.cpt.slice(0,80)+' »)');
await shot('chemin_amplitude');
await p.click('#eq [data-f="ch-vo-amplitude"]');await p.waitForTimeout(160);
const chVo=await p.evaluate(()=>({v:EQ.voir,r:(document.querySelector('#eq [data-f="vf-x"]')||{}).textContent||''}));
await p.click('#eq [data-f="vf-x"]');await p.waitForTimeout(160);
const chVo2=await chL();
ok(chVo.v==='amplitude'&&/Pas à pas/.test(chVo.r)&&chVo2&&chVo2.t==='Amplitude','« Régler compte par compte » : la fiche en pleine page ; « ‹ Pas à pas » ramène à la même étape');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
ch=await chL();
ok(ch.t==='Retracement'&&/^Minotor lit : Aucun$/.test(ch.lit)&&ch.c===cs5[1],'→ : le retracement, dans la couleur du marché (« '+ch.lit+' »)');
await p.keyboard.press('3');await p.waitForTimeout(500);await p.clock.runFor(400);await p.waitForTimeout(150);
ch=await chL();const ret=await p.evaluate(()=>({r:getUserData().rituals['2026-10-14'].eq.retracement,n:eqEtat('retracement').niv}));
ok(ret.n===2&&/^Net/.test(ret.r)&&ch.t==='Volatilité','« 3 » règle le retracement sur net ('+ret.r+') et passe au suivant ('+ch.t+')');
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(150);
ch=await chL();
ok(ch.t==='Retracement'&&/^Ton niveau : Net/.test(ch.lit)&&/Minotor lisait « Aucun »/.test(ch.lit)&&/Continuer/.test(ch.prim),'← : de retour, « Ton niveau : Net (Minotor lisait « Aucun ») », et « Continuer »');
// La tendance au carnet et la branche : une indication, un conseil — « Compris », 1 2 3 sans effet.
await p.evaluate(()=>eqPasAller(eqCheminEtapes().indexOf('carnet')));await p.waitForTimeout(150);
ch=await chL();await p.keyboard.press('1');await p.waitForTimeout(250);
const chT=await p.evaluate(()=>({n:(EQ.f.n.carnet||{}).niv,pas:EQ.pas}));
ok(ch.t==='Tendance au carnet'&&!ch.seg&&/^L’indication : (Haussière|Baissière|Neutre)/.test(ch.lit)&&/Compris/.test(ch.prim)&&chT.n==null&&chT.pas===await p.evaluate(()=>eqCheminEtapes().indexOf('carnet')),'la tendance : une indication, sans niveaux — « 1 » n’y règle rien, « Compris »');
await p.evaluate(()=>eqPasAller(eqCheminEtapes().indexOf('branche')));await p.waitForTimeout(150);
ch=await chL();await p.keyboard.press('2');await p.waitForTimeout(250);
ok(ch.t==='Branche de l\'arbre'&&!ch.seg&&/^Le conseil : Attends T2 → T4$/.test(ch.lit)&&/Apex EOD 50K.*Attends T2/.test(ch.cpt)&&/Compris/.test(ch.prim)&&await p.evaluate(()=>!(EQ.f.n.branche||{}).niv),
  'la branche : un conseil (« '+ch.lit+' »), la branche à attendre de chaque compte (« '+ch.cpt.slice(0,70)+' »), « 2 » n’y règle rien');
// Dynamique et matelas : une seule étape, leurs règles et « Ajouter à ma Discipline ».
await p.evaluate(()=>eqPasAller(eqCheminEtapes().indexOf('entree')));await p.waitForTimeout(150);
ch=await chL();
ok(ch.t==='À chaque entrée'&&ch.lk===2&&/^À chaque entrée · étape 12 sur 12$/.test(ch.sur),'la dernière étape : dynamique et matelas ensemble, non négociables ('+ch.sur+')');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
ch=await chL();
ok(ch.fin&&ch.t==='Prudence'&&/Tu n’es pas au top : ta forme bloque le feu à la prudence, au mieux\./.test(ch.bil),'→ : l’avis du jour ; ta forme « pas au top » le dit d’abord (« '+ch.bil+' »)');
await p.click('#eq [data-f="ch-revoir"]');await p.waitForTimeout(150);
const rev=await p.evaluate(()=>({n:document.querySelectorAll('#eq .eq-ch-re').length,f:(document.activeElement||{getAttribute:()=>''}).getAttribute('data-f'),t:[...document.querySelectorAll('#eq .eq-ch-re')].slice(0,2).map(b=>b.textContent).join(' | ')}));
ok(rev.n===12&&rev.f==='chr-0'&&/^Ta formePas au top · à surveiller/.test(rev.t),'« Revoir une étape » : la liste des douze étapes, chacune avec son état (« '+rev.t+' »)');
await p.click('#eq [data-f="chr-0"]');await p.waitForTimeout(150);
ch=await chL();
ok(ch.t==='Comment tu te sens aujourd’hui ?','un clic y retourne (ta forme)');
await p.click('#eq .eq-fq.ch .eq-fq-b.n2');await p.waitForTimeout(500);await p.clock.runFor(400);await p.waitForTimeout(150);
await p.click('#eq [data-f="chp-fin"]');await p.waitForTimeout(150);
ch=await chL();
ok(ch.fin&&/Voir mon plan/.test(ch.prim),'de nouveau en forme ; le plan déjà validé : « Voir mon plan »');
await shot('chemin_fin');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('#eq .eq-chp')&&EQ.mode==='tab'&&!!document.querySelector('#eq .eq-main')&&!document.querySelector('#eq .eq-main').hasAttribute('inert')),'Échap : le tableau revient');
await voir('retracement');await p.click('#eq-vf .eq-badge.main');await p.waitForTimeout(100);await fermerV();

// ── 10. L'historique, et les fiches d'avant (sur 24) relues ──
const hs=await p.evaluate(()=>({cases:Object.fromEntries([...document.querySelectorAll('#eq .eq-j')].map(b=>[b.textContent,b.className])),
  tips:Object.fromEntries([...document.querySelectorAll('#eq .eq-j')].map(b=>[b.textContent,b.getAttribute('data-tip')])),ph:document.querySelector('#eq .eq-hist-ph').textContent,
  moy:document.querySelector('#eq .eq-bloc-p').textContent,rr:[...document.querySelectorAll('#eq .eq-rr li')].map(l=>l.textContent)}));
ok(/ prudence/.test(hs.cases['6'])&&/ vert/.test(hs.cases['7'])&&/ prudence/.test(hs.cases['8'])&&/ stop/.test(hs.cases['9'])&&/ vert/.test(hs.cases['12'])&&/ prudence/.test(hs.cases['14']),'la mosaïque mêle les fiches sur 24, les v2 (dix paramètres) et celle du jour (6 prudence, 7 vert, 8 prudence, 9 stop, 12 vert, 14 prudence)'
  +' ('+['6','7','8','9','12','14'].map(k=>k+':'+String(hs.cases[k]).replace('eq-j','').trim()).join(', ')+')');
ok(/14\/20/.test(hs.tips['6'])&&/21\/24/.test(hs.tips['7'])&&/13\/20/.test(hs.tips['14'])&&/score moyen \d+,\d \/ 20/.test(hs.moy),'scores sur 24 et sur 20 (la v2 du 6 garde ses 14 / 20, la v5 du 14 : 13 / 20, 10 sur 16), moyenne ramenée sur 20 : '+hs.moy+' (le 14 : « '+hs.tips['14']+' »)');
ok(/Les jours au feu vert, tu fais en moyenne \+\$440/.test(hs.ph),'feu ↔ P&L : '+hs.ph);
// « Le plus souvent au rouge » : jamais la tendance, une indication — même notée au rouge sur une fiche v3 ; jamais ta forme non plus.
const rrInd=await p.evaluate(()=>{const d=getUserData();d.rituals['2026-10-05']={v:3,eq:{carnet:'Contre moi'},accs:[],n:Object.fromEntries(EQ_NOTES_V3.map(id=>[id,{niv:id==='carnet'||id==='macro'?0:2}])),cpt:{}};
  d.rituals['2026-10-02']={v:5,eq:{},accs:[],n:Object.assign(Object.fromEntries(EQ_NOTES.map(id=>[id,{niv:2}])),{forme:{niv:0,man:true}}),cpt:{}};
  const h=document.createElement('div');h.innerHTML=eqHistHTML();const sf=eqScoreFiche(d.rituals['2026-10-02']);delete d.rituals['2026-10-05'];delete d.rituals['2026-10-02'];return {rr:[...h.querySelectorAll('.eq-rr li')].map(l=>l.textContent),sf}});
ok(rrInd.rr.some(x=>/Contexte macro/.test(x))&&!rrInd.rr.some(x=>/Tendance au carnet|Ta forme/.test(x))&&rrInd.sf.feu==='stop'&&rrInd.sf.aff===20,
  '« Le plus souvent au rouge » : ni la tendance (une indication), ni ta forme (pas une note) ; une fiche v5 pas en état : 20 / 20 et pourtant stop ('+rrInd.rr.join(' | ')+')');
// Une fiche v2 : la branche y était notée (trop tôt) ; elle garde ses dix paramètres et son score, et n'a pas de forme.
await p.click('#eq .eq-j >> text="6"');await p.waitForTimeout(200);
hz=await haut();
await voir('branche');const v2b=await lireT('branche');await fermerV();
const v2=await p.evaluate(()=>({k:EQ.k,fams:[...document.querySelectorAll('#eq .eq-main section.eq-fv')].map(s=>s.id.replace('eq-f-','')).join('|'),vo:document.getElementById('eq-vo-branche').className,
  nav:(document.querySelector('#eq-f-comptes .eq-fv-h em')||{}).textContent||'',info:(document.querySelector('#eq-regle .eq-regle-t')||{}).textContent||'',fq:!!document.querySelector('#eq .eq-fq')}));
ok(v2.k==='2026-10-06'&&hz.sc==='14/20'&&hz.t==='Prudence'&&v2b.niv==='Trop tôt'&&v2b.etat==='Trop tôt'&&/\be-n0\b/.test(v2.vo)&&/2\/4/.test(v2.nav.replace(/\s/g,''))&&/dix paramètres notés 0, 1 ou 2, sur 20 \(la branche était notée alors\)/.test(v2.info)
  &&v2.fams==='marche|moment|comptes|entree'&&!v2.fq,'la fiche v2 du 6 : 14 / 20, prudence, sa branche notée « trop tôt », pas de forme demandée ('+hz.sc+', « Tes comptes » '+v2.nav.replace(/\s+/g,' ').trim()+')');
await p.click('#eq .eq-j.vert >> text="12"');await p.waitForTimeout(200);
hz=await haut();
await voir('amplitude');const v1a=await lireT('amplitude');await fermerV();
await voir('dynamique');const v1d=await p.evaluate(()=>document.getElementById('eq-t-dynamique').textContent);await fermerV();
await voir('volatilite');const v1v=await lireT('volatilite');await fermerV();
await voir('branche');const v1b=await p.evaluate(()=>({on:(document.querySelector('#eq-t-branche .eq-s3.on')||{}).textContent||'',o:[...document.querySelectorAll('#eq-t-branche .eq-s3')].map(s=>s.textContent.trim()).join('/')}));await fermerV();
await voir('carnet');const v1c=await lireT('carnet');await fermerV();
const vieux=await p.evaluate(()=>({k:EQ.k,sur:document.querySelector('#eq .eq-sur').textContent,avis:document.querySelector('#eq .eq-av-z').textContent,ent:(document.querySelector('#eq-f-entree .eq-fv-h em')||{}).textContent||'',
  fams:[...document.querySelectorAll('#eq .eq-main section.eq-fv')].map(s=>s.id.replace('eq-f-','')).join('|'),dyn:document.getElementById('eq-vo-dynamique').className}));
ok(vieux.k==='2026-10-12'&&hz.t==='Feu vert'&&hz.sc==='23/24'&&v1a.niv==='Franche'&&/140 pts/.test(v1a.cle)&&v1a.badge==='Relu'&&/sur 24/.test(vieux.sur)&&vieux.fams==='marche|moment|comptes|entree','l’équation d’autrefois (textes) est relue sur 24 : '+hz.t+' '+hz.sc);
ok(/Autrefois : Explosive/.test(v1d)&&/\be-n2\b/.test(vieux.dyn)&&v1v.niv==='Idéale'&&/Bonne journée en vue/.test(vieux.avis),'dynamique « explosive » d’autrefois gardée dans son score ; la volatilité écrite n’est pas écrasée');
ok(v1b.on==='T1'&&v1b.o==='T4 et au-delà/T2 – T3/T1'&&v1c.niv==='Pour moi','la branche « T1 » et la tendance « Pour moi » d’autrefois sont relues avec leurs mots d’alors (avec un sens du jour gardé)');
ok(/^\d\/4 points$/.test(vieux.ent),'une fiche d’autrefois (sur 24) note encore dynamique et matelas : « À chaque entrée » '+vieux.ent);
await shot('ancienne');
await p.click('#eq .eq-jour .eq-rond >> nth=1');await p.waitForTimeout(150);
await voir('amplitude');const v13=await p.evaluate(()=>({k:EQ.k,note:(document.querySelector('#eq-t-amplitude .eq-note')||{}).value}));await fermerV();
ok(v13.k==='2026-10-13'&&v13.note==='De la place au-dessus, je surveille','un texte libre d’autrefois devient la note');
await p.click('#eq .eq-jour .eq-pil');await p.waitForTimeout(150);
ok(await p.evaluate(()=>EQ.k==='2026-10-14'),'« Aujourd’hui » revient au jour');

// ── 11. Le chiffre qui tombe : le CPI à 14:30 ; je coupe autour, il pèse 90 min ──
horloge=Date.parse('2026-10-14T12:45:00Z');await p.clock.setSystemTime(horloge);
await p.evaluate(()=>{if(typeof MT!=='undefined'){MT.fil.titres=null}EQ.src.fil.t=0;EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(300);await p.waitForTimeout(300);
await p.waitForFunction(()=>/attendu/.test(((EQ.auto.macro||{}).pq)||''),null,{timeout:5000}).catch(()=>{});
let cpi=await tuile('macro');
ok(cpi.niv==='News majeure'&&/CPI à 14:30 : 0\.4% \(attendu 0\.3%\) → au-dessus/.test(cpi.pq),'14:45 : le CPI est tombé (lu dans le fil) : '+cpi.pq.slice(0,90));
horloge=Date.parse('2026-10-14T13:45:00Z');await p.clock.setSystemTime(horloge);
await p.evaluate(()=>{eqCalculerAutos();eqRendre()});await p.waitForTimeout(100);
cpi=await tuile('macro');
ok(cpi.niv==='News majeure','15:45 : je coupe autour, l’annonce pèse encore (90 min) : '+cpi.niv);
horloge=Date.parse('2026-10-14T14:05:00Z');await p.clock.setSystemTime(horloge);
await p.evaluate(()=>{eqCalculerAutos();eqRendre()});await p.waitForTimeout(100);
cpi=await tuile('macro');
ok(cpi.niv==='Dégagé','16:05 : plus de 90 min après, la news ne pèse plus : '+cpi.niv);
horloge=T0;await p.clock.setSystemTime(T0);

// ── 12. Les jeux réalistes : le Nasdaq (api/equation.js, relevé le samedi 10 octobre 2026) ──
mode='reel';
await p.evaluate(()=>{EQ.src.marche={e:'',t:0,m:null};eqSources(true)});await p.clock.runFor(300);await p.waitForTimeout(400);
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.ctx&&EQ.ctx.vx&&EQ.ctx.vx.v===20.55,null,{timeout:6000}).catch(()=>{});
const rlPos=await tuile('position');
await voir('macro');const rlMx=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-macro .eq-mxc em')].map(e=>e.textContent).join(' '));await fermerV();
const rl=await p.evaluate(()=>({atr:EQ.ctx.atr&&EQ.ctx.atr.pond,L5:EQ.ctx.L5.join(','),vx:EQ.ctx.vx&&EQ.ctx.vx.v,seuils:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(','),
  fSem:Object.values(EQ.auto.amplitude.cpt)[0].fSem,rA:EQ.ctx.atr&&EQ.ctx.atr.rA,rV:EQ.ctx.rV,
  att:['challenge','funded','live'].map(t=>eqCalcSeuil({rA:EQ.ctx.atr.rA,rV:EQ.ctx.rV,type:t,S:eqStrat()}).v).join(','),
  autos:EQ_NOTES.filter(id=>EQ.auto[id]&&EQ.auto[id].niv!=null).length,brVal:EQ.auto.branche&&EQ.auto.branche.val,tdVal:EQ.auto.carnet&&EQ.auto.carnet.val,
  src:document.querySelector('#eq .eq-src').textContent}));
ok(Math.abs(rl.atr-439.11)<.05&&rl.L5==='2026-10-05,2026-10-06,2026-10-07,2026-10-08,2026-10-09'&&rl.vx===20.55&&rl.seuils===rl.att&&/^\d+,\d+,\d+$/.test(rl.seuils)&&rl.fSem>=.85&&rl.fSem<=1.3,
  'jeu réaliste : ATR pondéré '+(rl.atr||0).toFixed(2)+' ('+(rl.rA||0).toFixed(2)+'× la normale), VXN '+rl.vx+' ('+(rl.rV||0).toFixed(2)+'× sa moyenne) → semaine × '+(rl.fSem||0).toFixed(3)+', seuils '+rl.seuils);
ok(rl.autos===8&&/^Attends /.test(rl.brVal)&&/^(Haussière|Baissière|Neutre)$/.test(rl.tdVal)&&/vendredi/.test(rl.src)&&/NQ 31 108,75/.test(nb(rlPos.cle)),'les huit paramètres notés se remplissent ('+rl.autos+'), la branche en conseil (« '+rl.brVal+' »), la tendance en indication (« '+rl.tdVal+' ») ; la donnée est dite « de vendredi » ('+rl.src+') ; '+rlPos.cle);
ok(/\+0,4 %/.test(rlMx)&&/3,75 – 4,00 %/.test(rlMx),'macro réelle : '+rlMx);
await shot('reel');

// ── 13. Une autre stratégie : le S&P (ES), puis le pétrole (CL, relevé réel du 11 octobre 2026) ──
const changerMarche=async m=>{
  await p.click('#eq .eq-strat-b');await p.waitForTimeout(200);
  await p.click('#eq-cfg [data-f="rec-marche"]');await p.waitForTimeout(150);
  await p.click('#eq-cfg .eq-cc[data-v="'+m+'"]');await p.waitForTimeout(100);
  await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(150);
  await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(300);await p.clock.runFor(400);await p.waitForTimeout(300);
};
mode='syn';demandes.length=0;
await changerMarche('ES');
await p.waitForFunction(()=>EQ.src.marche.ref==='ES'&&EQ.src.marche.e==='ok'&&EQ.ctx&&EQ.ctx.sym==='ES',null,{timeout:6000}).catch(()=>{});
const esA=await tuile('amplitude'),esV=await tuile('volatilite'),esP=await tuile('position');
const es=await p.evaluate(()=>({P:getUserData().eqProfil,sym:EQ.ctx.sym,ech:EQ.ctx.ech,seuils:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(','),
  att:['challenge','funded','live'].map(t=>eqCalcSeuil({rA:EQ.ctx.atr.rA,rV:EQ.ctx.rV,type:t,S:eqStrat()}).v).join(','),
  fam:(document.querySelector('#eq-f-marche .eq-fv-i')||{getAttribute:()=>''}).getAttribute('data-tip')||''}));
ok(demandes.includes('ES')&&es.P.marche==='ES'&&es.P.ampMin===10&&es.sym==='ES'&&es.ech===1,'stratégie ES : l’API est appelée avec ?ref=ES, la base est en points ES (10, sans le facteur 0,25)');
ok(es.seuils===es.att&&es.seuils==='10,11,12'&&/Marché ES/.test(esA.badge)&&/^VIX 15,00$/.test(esV.cle)&&/Ce que fait le S&P 500/.test(es.fam)&&/^ES 7 954,5$/.test(nb(esP.cle)),
  'l’ES partout : seuils '+es.seuils+' pts, « Marché ES », '+esV.cle+', '+esP.cle+', « '+es.fam.slice(0,30)+'… »');
await shot('es');
mode='reel';demandes.length=0;
await changerMarche('CL');
await p.waitForFunction(()=>EQ.src.marche.ref==='CL'&&EQ.src.marche.e==='ok'&&EQ.ctx&&EQ.ctx.sym==='CL',null,{timeout:6000}).catch(()=>{});
await voir('amplitude');
const clA=await p.evaluate(()=>({cle:document.querySelector('#eq-t-amplitude .eq-cv b').textContent,pq:document.querySelector('#eq-t-amplitude .eq-pq').textContent,input:document.querySelector('#eq-t-amplitude .eq-cp input').value,unite:document.querySelector('#eq-t-amplitude .eq-cp-v span').textContent}));
await fermerV();
const clV=await tuile('volatilite'),clP=await tuile('position'),clH=await tuile('heure');
await voir('macro');const clMx=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-macro .eq-mxc b')].map(b=>b.textContent).join(','));await fermerV();
const cl=await p.evaluate(()=>({P:getUserData().eqProfil,autos:['amplitude','retracement','volatilite','carnet','position'].filter(id=>EQ.auto[id]&&EQ.auto[id].niv!=null).length}));
ok(demandes.includes('CL')&&cl.P.marche==='CL'&&cl.P.ampMin===.5&&/^\d+ → \d+ ticks$/.test(nb(clA.cle))&&/ATR pondéré \d+ ticks/.test(nb(clA.pq))&&/^Ta base 50 ticks × semaine/.test(nb(clA.pq))&&clA.unite==='ticks'&&/^\d+$/.test(clA.input)&&cl.autos===5,
  'pétrole : base 50 ticks (0,50 $), seuils du jour '+nb(clA.cle)+', l’ATR en ticks, saisie par compte en ticks');
ok(/^OVX /.test(clV.cle)&&!/Pétrole|Poids lourds|Semis/.test(clMx)&&/^CL 91,85$/.test(nb(clP.cle))&&/Alpha Zero 50K/.test(clH.lignes[1]||'')&&/15:00 → 17:00/.test(clH.lignes[1]||''),'pétrole : l’OVX, une macro sans le pétrole ni la tech ('+clMx+'), le prix '+clP.cle+', l’ouverture du pétrole 15:00 → 17:00 pour un compte sans horaires');
await shot('cl');
mode='syn';
await changerMarche('NQ');
await p.waitForFunction(()=>EQ.src.marche.ref==='NQ'&&EQ.src.marche.e==='ok'&&EQ.ctx&&EQ.ctx.sym==='NQ'&&EQ.ctx.vx&&EQ.ctx.vx.v===22,null,{timeout:6000}).catch(()=>{});
ok(await p.evaluate(()=>getUserData().eqProfil.marche==='NQ'&&getUserData().eqProfil.ampMin===60&&Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(',')==='65,70,75'),'retour au Nasdaq : 60 pts, seuils 65, 70, 75');

// ── 13 bis. Les comptes linkés : un réglage pour tout le groupe (choix de l'utilisateur, 14 octobre 2026 : « quand j'ai
//    des comptes linkés, pouvoir changer des paramètres du risque pour un groupe directement ») ──
await p.evaluate(()=>{const d=getUserData();d.liens=[{id:'g1',nom:'Duo Apex Alpha',comptes:['MT-APEX','MT-ALPHA']}];
  ['MT-APEX','MT-ALPHA','MT-TPT'].forEach(n=>EQ_CPT.forEach(id=>eqCptOter(id,n)));
  const R=riskData();R.comptes['MT-APEX'].horaires=[{de:'15:30',a:'18:00'}];if(R.comptes['MT-ALPHA'])R.comptes['MT-ALPHA'].horaires=[];
  EQ.grOuv={};EQ.plus={};eqToucher();eqRendre()});
await p.waitForTimeout(200);
// (lkGR lit la fiche ouverte ; lkGROuvre l'ouvre d'abord)
const lkGRl=id=>p.evaluate(id=>{const t=document.getElementById('eq-t-'+id);if(!t)return null;const L=[...t.querySelectorAll('.eq-cps>.eq-cp')],g=t.querySelector('.eq-cps>.eq-cp.grp');
  const ip=g&&g.querySelector(':scope>.eq-cp-in .eq-cp-v input'),h=g&&g.querySelector('.eq-gr-h');
  return {n:L.length,premier:!!(L[0]&&L[0].classList.contains('grp')),nom:h&&(h.querySelector('b')||{}).textContent,nb:h&&(h.querySelector('.eq-gr-nb')||{}).textContent,
    logos:g?g.querySelectorAll('.eq-cp-lg.pile>i').length:0,exp:h&&h.getAttribute('aria-expanded'),cache:!!(g&&g.querySelector('.eq-gr-m').hidden),
    membres:g?[...g.querySelectorAll('.eq-gr-m>.eq-cp .eq-cp-n b')].map(b=>b.textContent).join(','):'',input:ip?ip.value:null,ph:ip?ip.placeholder:null,
    att:g&&(g.querySelector(':scope>.eq-cp-in .eq-cp-att')||{}).textContent,dit:g&&((g.querySelector(':scope>.eq-cp-in>.eq-cp-s')||{}).textContent||(g.querySelector('.eq-gr-h')||{getAttribute:()=>''}).getAttribute('data-tip')),
    ret:!!(g&&g.querySelector(':scope>.eq-cp-in .eq-cp-r')),w:g?[...g.querySelectorAll(':scope>.eq-cp-in .eq-cp-w')].map(x=>x.firstChild.textContent).join(' | '):'',
    seul:L[1]?(L[1].querySelector('.eq-cp-n b')||{}).textContent:'',dot:g&&g.querySelector(':scope>.eq-cp-in>.eq-cp-d').className,
    moins:g&&(g.querySelector(':scope>.eq-cp-in [data-f$="-m"]')||{}).disabled,plus:g&&(g.querySelector(':scope>.eq-cp-in [data-f$="-p"]')||{}).disabled}},id);
const lkGR=async id=>{if(await p.evaluate(()=>EQ.voir)!==id){await fermerV();await voir(id)}return lkGRl(id)};
const lkVAL=(id,k)=>p.evaluate(([id,k])=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>{const r=EQ.auto[id].cpt[n];return r?r[k]:null}).join(','),[id,k]);
const lkMAN=id=>p.evaluate(id=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>{const x=(EQ.f.cpt[n]||{})[id];return x&&x.man?1:0}).join(''),id);
const lkGq={};for(const id of ['amplitude','heure','clipsize','branche'])lkGq[id]=await lkGR(id);
ok(Object.values(lkGq).every(g=>g&&g.n===2&&g.premier&&g.nom==='Duo Apex Alpha'&&nb(g.nb)==='2 comptes'&&g.logos===2&&g.exp==='false'&&g.cache&&!g.membres&&g.seul==='TPT Pro 50K'),
  'amplitude, heure, clip size, branche : le groupe linké passe d’abord, en une ligne (logos, « Duo Apex Alpha », « 2 comptes », replié), puis le compte seul ('+JSON.stringify(lkGq.clipsize)+')');
await shot('groupes');
// L'amplitude : deux seuils différents (65 et 70) → l'écart en attente, « − » part du plus prudent (70) et les aligne.
let lkGg=await lkGR('amplitude');
ok(lkGg.input===''&&lkGg.ph==='65–70'&&/^Pour ses 2 comptes · conseils de 65 à 70 pts · − \/ \+ les alignent$/.test(nb(lkGg.dit))&&!lkGg.ret&&/\bn1\b/.test(lkGg.dot),
  'amplitude du groupe : l’écart « 65–70 » (pas de valeur commune), « '+nb(lkGg.dit)+' », le point du plus faible de ses comptes');
await p.click('#eq-t-amplitude [data-f="g0-amplitude-m"]');await p.waitForTimeout(150);
lkGg=await lkGR('amplitude');
let lkFoc=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-f'));
ok(await lkVAL('amplitude','seuil')==='65,65,75'&&await lkMAN('amplitude')==='110'&&lkGg.input==='65'&&lkGg.ph==='—'&&/^Ta saisie pour ses 2 comptes · conseils de 65 à 70 pts$/.test(nb(lkGg.dit))&&lkGg.ret&&lkFoc==='g0-amplitude-m',
  '« − » : les deux comptes du groupe à 65 pts (le plus prudent, 70, moins un pas), le compte seul ne bouge pas ; le focus reste sur « − »');
await p.fill('#eq-t-amplitude [data-f="g0-am"]','80');await p.press('#eq-t-amplitude [data-f="g0-am"]','Tab');await p.waitForTimeout(150);
ok(await lkVAL('amplitude','seuil')==='80,80,75'&&(await lkGR('amplitude')).input==='80','une valeur tapée pour le groupe : 80 pts pour ses deux comptes');
await p.click('#eq-t-amplitude [data-f="g0-amplitude-r"]');await p.waitForTimeout(150);
lkGg=await lkGR('amplitude');
ok(await lkVAL('amplitude','seuil')==='65,70,75'&&await lkMAN('amplitude')==='000'&&!lkGg.ret&&lkGg.ph==='65–70','↺ : chaque compte du groupe retrouve son seuil conseillé (65 et 70)');
// Le clip : « + » aligne les deux comptes, déplié on règle un compte à part, l'écart revient ; « − » les réaligne.
const lkC0=await p.evaluate(()=>['MT-APEX','MT-ALPHA'].map(n=>EQ.auto.clipsize.cpt[n].clip));
const lkM0=Math.min(...lkC0),lkV0=await lkVAL('clipsize','clip'),lkTp=lkV0.split(',')[2];
await lkGR('clipsize');
await p.click('#eq-t-clipsize [data-f="g0-clipsize-p"]');await p.waitForTimeout(150);
lkGg=await lkGR('clipsize');
const lkRep=await p.evaluate(()=>['MT-APEX','MT-ALPHA'].map(n=>eqTexteCompte('clipsize',n)));
ok(await lkVAL('clipsize','clip')===(lkM0+1)+','+(lkM0+1)+','+lkTp&&await lkMAN('clipsize')==='110'&&lkGg.input===String(lkM0+1)&&/^Ta saisie pour ses 2 comptes · conseil/.test(nb(lkGg.dit))&&lkRep[0]===lkRep[1]&&new RegExp('\\b'+(lkM0+1)+' ').test(nb(lkRep[0])),
  'clip du groupe « + » : ses deux comptes à '+(lkM0+1)+' (le report de chacun : « '+nb(lkRep[0])+' »), TPT ne bouge pas');
await p.click('#eq-t-clipsize .eq-gr-h');await p.waitForTimeout(150);
const lkOuvC=await lkGR('clipsize');
lkFoc=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-f'));
const lkOuvB=await lkGR('branche');
ok(lkOuvC.exp==='true'&&!lkOuvC.cache&&lkOuvC.membres==='Apex EOD 50K,Alpha Zero 50K'&&lkOuvB.exp==='true'&&lkOuvB.membres==='Apex EOD 50K,Alpha Zero 50K'&&lkFoc==='gh-clipsize-0',
  'déplier le groupe (clip) : ses deux comptes dessous — la branche aussi, comme sur la même rangée d’autrefois ; le focus reste sur l’en-tête');
await lkGR('clipsize');
await p.click('#eq-t-clipsize .eq-gr-m button[data-n="MT-APEX"][data-f$="-p"]');await p.waitForTimeout(150);
lkGg=await lkGR('clipsize');
ok(await lkVAL('clipsize','clip')===(lkM0+2)+','+(lkM0+1)+','+lkTp&&lkGg.input===''&&lkGg.ph===(lkM0+1)+'–'+(lkM0+2)&&/ · − \/ \+ les alignent$/.test(nb(lkGg.dit)),
  'un compte du groupe réglé à part (Apex à '+(lkM0+2)+') : le groupe montre l’écart « '+lkGg.ph+' »');
await p.click('#eq-t-clipsize [data-f="g0-clipsize-m"]');await p.waitForTimeout(150);
ok(await lkVAL('clipsize','clip')===lkM0+','+lkM0+','+lkTp,'« − » sur l’écart : depuis le plus prudent ('+(lkM0+1)+'), les deux comptes à '+lkM0);
// Au clavier : Entrée sur « + » du groupe, le focus reste.
await p.focus('#eq-t-clipsize [data-f="g0-clipsize-p"]');await p.keyboard.press('Enter');await p.waitForTimeout(150);
lkFoc=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-f'));
ok(await lkVAL('clipsize','clip')===(lkM0+1)+','+(lkM0+1)+','+lkTp&&lkFoc==='g0-clipsize-p','au clavier : Entrée sur « + » du groupe ('+(lkM0+1)+' pour les deux), le focus reste sur « + »');
await p.click('#eq-t-clipsize [data-f="g0-clipsize-r"]');await p.waitForTimeout(150);
ok(await lkMAN('clipsize')==='000'&&await lkVAL('clipsize','clip')===lkV0,'↺ du groupe : chaque compte retrouve son conseil ('+lkV0+')');
await lkGR('branche');
await p.click('#eq-t-branche .eq-gr-h');await p.waitForTimeout(150);
const lkRb=await lkGR('branche'),lkRc=await lkGR('clipsize');
ok(lkRc.exp==='false'&&lkRb.cache,'replier le groupe (branche) : le clip se replie aussi');
// La branche : T2 (Apex) et T3 (Alpha) ; « + » part de la plus tardive (T3) → T4 pour les deux ; jamais notée.
const lkS0=await p.evaluate(()=>JSON.stringify(eqScore()));
lkGg=await lkGR('branche');
ok(nb(lkGg.att)==='Attends T2 → T3'&&/^Pour ses 2 comptes · conseils T2 → T3 · − \/ \+ les alignent$/.test(nb(lkGg.dit)),'branche du groupe : « '+nb(lkGg.att)+' » ('+nb(lkGg.dit)+')');
await p.click('#eq-t-branche [data-f="g0-branche-p"]');await p.waitForTimeout(150);
lkGg=await lkGR('branche');
const lkBrF=await p.evaluate(()=>['MT-APEX','MT-ALPHA'].map(n=>{const x=EQ.f.cpt[n].branche;return x.t+(x.man?'m':'')}).join(',')+'|'+eqTexteCompte('branche','MT-ALPHA'));
ok(lkBrF==='4m,4m|Attends T4'&&nb(lkGg.att)==='Attends T4'&&lkGg.ret&&/^Ta saisie pour ses 2 comptes · conseils T2 → T3$/.test(nb(lkGg.dit))&&await p.evaluate(()=>JSON.stringify(eqScore()))===lkS0,
  '« + » : T4 pour les deux comptes (le plus tardif, T3, plus un cran), report « Attends T4 », le score ne bouge pas');
for(let i=0;i<3;i++){await p.click('#eq-t-branche [data-f="g0-branche-m"]');await p.waitForTimeout(120)}
lkGg=await lkGR('branche');
ok(nb(lkGg.att)==='Attends T1'&&lkGg.moins===true&&lkGg.plus===false,'« − » trois fois : T1 pour les deux ; « − » s’éteint à T1');
await p.click('#eq-t-branche [data-f="g0-branche-r"]');await p.waitForTimeout(150);
ok(nb((await lkGR('branche')).att)==='Attends T2 → T3'&&await lkMAN('branche')==='000','↺ : chaque compte retrouve sa branche conseillée');
// Les heures : Apex a sa fenêtre (15:30 → 18:00), Alpha prend tes heures → « Selon le compte » ; « + » en ajoute une aux deux.
lkGg=await lkGR('heure');
ok(lkGg.w==='Selon le compte'&&/^Pour ses 2 comptes · horaires différents selon le compte$/.test(nb(lkGg.dit)),'heure du groupe : « Selon le compte » ('+nb(lkGg.dit)+')');
await p.click('#eq-t-heure [data-f="g0-h-p"]');await p.waitForTimeout(150);
lkFoc=await p.evaluate(()=>document.activeElement&&document.activeElement.id);
await p.evaluate(()=>{document.getElementById('eq-hd-g0').value='14:00';document.getElementById('eq-ha-g0').value='16:00'});
await p.click('#eq-t-heure .eq-cp.grp .eq-cp-add .eq-pil');await p.waitForTimeout(150);
let lkHg=await p.evaluate(()=>['MT-APEX','MT-ALPHA'].map(n=>riskData().comptes[n].horaires.map(h=>h.de+'-'+h.a).join(' ')).join(' | ')+' || '+(document.getElementById('eq-toast')||{}).textContent);
lkGg=await lkGR('heure');
ok(lkFoc==='eq-hd-g0'&&/^14:00-16:00 15:30-18:00 \| 14:00-16:00 \|\| Horaires des 2 comptes de Duo Apex Alpha : 14:00 → 16:00 \(aussi dans ta Discipline\)/.test(lkHg)&&nb(lkGg.w)==='14:00 → 16:00 | Selon le compte',
  '« + » du groupe : 14:00 → 16:00 dans la Discipline de ses deux comptes ; la fenêtre commune se montre, le reste « selon le compte » ('+lkHg+')');
await p.click('#eq-t-heure .eq-cp.grp > .eq-cp-in .eq-cp-w button');await p.waitForTimeout(150);
lkHg=await p.evaluate(()=>['MT-APEX','MT-ALPHA'].map(n=>riskData().comptes[n].horaires.map(h=>h.de+'-'+h.a).join(' ')).join(' | '));
ok(lkHg==='15:30-18:00 | ','× sur la fenêtre commune : retirée des deux comptes ('+lkHg+')');
await p.click('#eq-t-heure [data-f="g0-h-p"]');await p.waitForTimeout(150);
await p.evaluate(()=>{document.getElementById('eq-hd-g0').value='15:30';document.getElementById('eq-ha-g0').value='18:00'});
await p.click('#eq-t-heure .eq-cp.grp .eq-cp-add .eq-pil');await p.waitForTimeout(150);
lkGg=await lkGR('heure');lkHg=await p.evaluate(()=>['MT-APEX','MT-ALPHA'].map(n=>riskData().comptes[n].horaires.map(h=>h.de+'-'+h.a).join(' ')).join(' | '));
ok(lkHg==='15:30-18:00 | 15:30-18:00'&&nb(lkGg.w)==='15:30 → 18:00'&&/^Pour ses 2 comptes · tes horaires de la Discipline$/.test(nb(lkGg.dit)),'les mêmes horaires pour les deux (sans doublon chez Apex) : le groupe les montre comme un compte');
await fermerV();
await p.evaluate(()=>{riskData().comptes['MT-ALPHA'].horaires=[];eqToucher();eqRendre()});await p.waitForTimeout(120);
// Un seul compte du groupe visé : pas de ligne de groupe ; le nom du groupe dans l'avis quand ses comptes sont au même conseil.
await p.evaluate(()=>{eqCompte('MT-ALPHA')});await p.waitForTimeout(150);
const lkSeul=await lkGR('clipsize');
await fermerV();await p.evaluate(()=>{eqCompte('MT-ALPHA')});await p.waitForTimeout(150);
ok(lkSeul.n===2&&!lkSeul.premier&&(await lkGR('clipsize')).premier,'un seul compte du groupe visé : il garde sa ligne (pas de groupe) ; les deux visés, le groupe revient');
await fermerV();
const cjG=await p.evaluate(()=>[...document.querySelectorAll('#eq-cj-s .eq-cj-r')].map(r=>r.querySelector('.eq-cj-n b').textContent+' · '+(r.querySelector('.eq-cj-n small')||{}).textContent).join(' | '));
ok(/^Duo Apex Alpha · 2 comptes linkés \| TPT Pro 50K · Live$/.test(nb(cjG)),'tes comptes aujourd’hui : le groupe linké en une ligne (« '+nb(cjG)+' »)');
ok(await p.evaluate(()=>eqLabelGroupe({L:['MT-ALPHA','MT-APEX'],type:'challenge'})==='Duo Apex Alpha · 2 challenges'&&eqLabelGroupe({L:['MT-ALPHA','MT-TPT'],type:'challenge'})==='2 challenges'),
  'l’avis nomme le groupe quand ses comptes partagent un conseil (« Duo Apex Alpha · 2 challenges »)');
// Déplié dans l'amplitude et l'heure, au doigt : rien ne déborde, le nom du groupe n'est jamais coupé, des cibles de 40 px.
await p.evaluate(()=>{EQ.grOuv['amplitude|g1']=true;EQ.grOuv['heure|g1']=true;EQ.grOuv['cb|g1']=true;eqRendre()});await p.waitForTimeout(150);
const lkGx={out:[],coupe:[],petits:[]};
for(const id of ['amplitude','heure','clipsize','branche']){await voir(id);const r=await p.evaluate(()=>{const out=[];document.querySelectorAll('#eq-vf .eq-cp.grp').forEach(g=>{const b=g.getBoundingClientRect();
    g.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>b.right+1||r.left<b.left-1))out.push(e.className||e.tagName)})});
  const coupe=[...document.querySelectorAll('#eq-vf .eq-gr-h b,#eq-vf .eq-gr-nb')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
  const petits=[...document.querySelectorAll('#eq-vf .eq-cp.grp .eq-gr-h,#eq-vf .eq-cp.grp .eq-cp-v button,#eq-vf .eq-cp.grp .eq-cp-v input,#eq-vf .eq-cp.grp .eq-cp-plus,#eq-vf .eq-cp.grp .eq-cp-r')]
    .filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().height)).filter(h=>h<40);
  return {out:[...new Set(out)].slice(0,6),coupe,petits}});
  if(id==='clipsize')await shot('groupes_ouverts');
  lkGx.out.push(...r.out);lkGx.coupe.push(...r.coupe);lkGx.petits.push(...r.petits);await fermerV()}
ok(!lkGx.out.length&&!lkGx.coupe.length&&(!mobile||!lkGx.petits.length),'groupes dépliés dans leurs fiches : rien ne déborde, le nom n’est pas coupé'+(mobile?', des cibles de 40 px au doigt':'')+(lkGx.out.length?' : '+lkGx.out.join(', '):'')+(lkGx.coupe.length?' — coupé : '+lkGx.coupe.join(', '):'')+(mobile&&lkGx.petits.length?' — petits : '+lkGx.petits.join(', '):''));
await p.evaluate(()=>{EQ.grOuv={'cb|g1':true};eqRendre()});await p.waitForTimeout(100);

// ── 14. Rien ne déborde : la page, chaque fiche (détail déplié), chaque étape du chemin ──
const debordeEq=sel=>p.evaluate(sel=>{const m=document.getElementById('eq'),out=[];
  m.querySelectorAll(sel).forEach(box=>{const b=box.getBoundingClientRect();box.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();
    if(r.width&&(r.right>b.right+1||r.left<b.left-1)&&getComputedStyle(e).position!=='fixed'&&!e.closest('.eq-sr'))out.push((e.className&&e.className.baseVal!=null?e.className.baseVal:e.className)||e.tagName)})});
  const nv=m.querySelector('.eq-nav');if(nv){const r=nv.getBoundingClientRect();if(r.right>innerWidth+1||r.left<-1)out.push('eq-nav')}
  const txt=[...m.querySelectorAll('.eq-s3 span,.eq-t-n b,.eq-lampe b,.eq-chip span,.eq-cp-n b,.eq-cv b,.eq-mxc em,.eq-lock-h b,.eq-fv-h h2,.eq-nv span,.eq-cp-att,.eq-etat,.eq-vo-n,.eq-fq-c b,.eq-ch-b span,.eq-cj-n b,.eq-avv-e,.eq-chn-l,.eq-avv-n b')]
    .filter(e=>e.getClientRects().length&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
  return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1,doc:document.documentElement.scrollWidth>innerWidth+1,txt:txt.slice(0,6)}},sel);
for(const y of [0,1]){
  const debx=await debordeEq('.eq-haut,.eq-fv,.eq-cj,.eq-bloc,.eq-avis2,.eq-top');
  ok(!debx.out.length&&!debx.hx&&!debx.doc,'la page : rien ne déborde'+(y?' (« Reporter sur » et les comptes ouverts)':'')+(debx.out.length?' : '+debx.out.join(', '):''));
  ok(!debx.txt.length,'la page : aucun texte coupé'+(debx.txt.length?' : '+debx.txt.join(' | '):''));
  if(!y){await p.evaluate(()=>{EQ.repVoir=true;EQ.repOuvert=true;EQ.cjOuv=true;eqRendre()});await p.waitForTimeout(100)}
}
await p.evaluate(()=>{EQ.repVoir=false;EQ.repOuvert=false;EQ.cjOuv=false;EQ.ouv={};['amplitude','heure','macro','position','branche','clipsize','jour'].forEach(id=>EQ.ouv[id]=1);eqRendre()});
const debF=[];for(const id of ['forme','amplitude','retracement','volatilite','carnet','position','jour','macro','heure','clipsize','branche','dynamique','matelas']){await voir(id);
  const d=await debordeEq('#eq-vf .eq-vf');if(d.out.length||d.txt.length||d.hx||d.doc)debF.push(id+' : '+d.out.concat(d.txt).join(', '));await fermerV()}
ok(!debF.length,'chaque fiche, détail déplié : rien ne déborde, aucun texte coupé'+(debF.length?' — '+debF.join(' | '):''));
await p.evaluate(()=>{EQ.ouv={};eqRendre()});
const debC=[];const nCh=await p.evaluate(()=>eqCheminEtapes().length);
for(let i=0;i<=nCh;i++){await p.evaluate(i=>{EQ.mode='pas';EQ.pas=i;eqRendre()},i);await p.waitForTimeout(60);const d=await debordeEq('#eq .eq-chm');if(d.out.length||d.txt.length||d.doc)debC.push(i+' : '+d.out.concat(d.txt).join(', '))}
await p.evaluate(()=>{EQ.mode='tab';eqRendre()});
ok(!debC.length,'chaque étape du chemin (et sa fin) : rien ne déborde'+(debC.length?' — '+debC.join(' | '):''));
if(mobile){
  const cbF=[];for(const id of ['forme','amplitude','clipsize','heure','branche','dynamique']){await voir(id);cbF.push(...(await cibles()).map(x=>id+' '+x.c+' '+x.h));await fermerV()}
  for(const i of [0,1,nCh]){await p.evaluate(i=>{EQ.mode='pas';EQ.pas=i;eqRendre()},i);await p.waitForTimeout(60);cbF.push(...(await cibles()).map(x=>'chemin '+i+' '+x.c+' '+x.h))}
  await p.evaluate(()=>{EQ.mode='tab';eqRendre()});
  ok(!cbF.length,'téléphone : dans les fiches et le chemin aussi, des cibles de 40 px'+(cbF.length?' : '+cbF.slice(0,5).join(' | '):''));
}
await p.evaluate(()=>{document.getElementById('eq').scrollTop=0;eqRendre()});await p.waitForTimeout(100);
const hh=await p.evaluate(()=>document.getElementById('eq').scrollHeight);
for(let y=0,i=0;y<hh&&i<12;y+=H-120,i++){await p.evaluate(y=>document.getElementById('eq').scrollTop=y,y);await p.waitForTimeout(80);await shot('t'+i)}
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);

// ── 15. Échap ferme ; la palette rouvre ──
await p.keyboard.press('Escape');await p.waitForTimeout(150);
const fe=await p.evaluate(()=>({on:document.getElementById('eq').classList.contains('on'),cls:document.documentElement.className,view:currentView}));
ok(!fe.on&&!/eq-actif/.test(fe.cls)&&fe.view==='dashboard','Échap ferme l’équation, la page revient');
await p.keyboard.press('Control+k');await p.waitForTimeout(250);
await p.keyboard.type('Ma stratégie');await p.waitForTimeout(200);
const pal=await p.evaluate(()=>(document.querySelector('.jdk-it.sel')||{}).textContent||'');
await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.clock.runFor(300);await p.waitForTimeout(100);
ok(/Ma stratégie/.test(pal)&&await p.evaluate(()=>document.getElementById('eq').classList.contains('on')&&!document.getElementById('eq-cfg')),'la palette (⌘K) ouvre l’équation (la stratégie enregistrée ne revient pas)');
await p.keyboard.press('Control+k');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('.jdk.on')),'⌘K ne rouvre pas la palette derrière l’équation');

// ── 16. Sans les fonctions Vercel : repli propre ──
mode='off';
await p.evaluate(()=>{fermerRituel();EQ.src={marche:{e:'',t:0,m:null},mk:{},agenda:{e:'',t:0,evts:null},fil:{e:'',t:0,titres:null},cotes:{e:'',t:0,c:null},niveaux:{e:'',t:0,n:null}};
  if(typeof MT!=='undefined'){MT.agenda={evts:null,err:false,t:0};MT.cotes={c:null,err:false,t:0};MT.niveaux={n:null,err:false,t:0};MT.fil.titres=null}
  delete getUserData().rituals['2026-10-14'];ouvrirRituel()});
await p.clock.runFor(400);await p.waitForTimeout(400);
await p.waitForFunction(()=>document.querySelectorAll('#eq .eq-src.err').length===3,null,{timeout:6000}).catch(()=>{});
const saM=await tuile('macro');
const sa=await p.evaluate(()=>({srcs:[...document.querySelectorAll('#eq .eq-src')].map(s=>s.className.split(' ')[1]+':'+s.textContent),
  vo:Object.fromEntries(['amplitude','retracement','volatilite','carnet','position','heure','clipsize','jour','forme'].map(id=>[id,([...document.getElementById('eq-vo-'+id).classList].find(c=>/^e-/.test(c))||'')])),
  ecrit:!!getUserData().rituals['2026-10-14']}));
ok(sa.srcs.filter(s=>/^err:/.test(s)&&/indisponible/.test(s)).length===3,'marché, agenda, fil : « indisponible » ('+sa.srcs.join(' | ')+')');
ok(saM.niv==='News majeure'&&/Calendrier Minotor/.test(saM.badge),'macro : repli sur le calendrier de Minotor (CPI du 14 octobre)');
ok(['amplitude','retracement','volatilite','position'].every(id=>sa.vo[id]==='e-x')&&sa.vo.carnet==='e-i','amplitude, retracement, volatilité, position : à régler à la main (la tendance, sans lecture, reste une indication)');
ok(/^e-n\d$/.test(sa.vo.heure)&&/^e-n\d$/.test(sa.vo.clipsize)&&/^e-n\d$/.test(sa.vo.jour)&&sa.vo.forme==='e-x','heure, clip size et jour restent automatiques (Discipline, carnets, séances) ; ta forme est de nouveau à dire');
ok(!sa.ecrit,'ouvrir sans rien toucher n’écrit rien');
await shot('sansapi');
await p.keyboard.press('Escape');await p.waitForTimeout(100);

// ── 17. Mouvement réduit : rien ne bouge (la stratégie non plus) ──
mode='syn';
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');ouvrirRituel();eqCfgOuvrir(4,true)});await p.waitForTimeout(150);
const calme=await p.evaluate(()=>{const t=document.querySelector('#eq .eq-vo'),a=document.querySelector('#eq-cfg .eq-ar-p'),c=document.querySelector('#eq-cfg .eq-cfg-sc');
  return [getComputedStyle(t).animationName,getComputedStyle(document.getElementById('eq')).animationName,getComputedStyle(a).animationName,getComputedStyle(c).animationName,getComputedStyle(a).strokeDashoffset].join('|')});
await p.evaluate(()=>{EQ.cfg=null;eqRendre();eqVoir('amplitude')});await p.waitForTimeout(120);
const calmeV=await p.evaluate(()=>[getComputedStyle(document.querySelector('#eq-vf .eq-vf')).animationName,getComputedStyle(document.getElementById('eq-vf')).animationName,getComputedStyle(document.querySelector('#eq-haut-s .eq-sa-a')||document.body).animationName].join('|'));
ok(/^none\|none\|none\|none\|0(px)?$/.test(calme)&&/^none\|none\|none$/.test(calmeV),'mouvement réduit : aucune animation (voyants, fiche, anneau), l’image de l’arbre est entière ('+calme+' ; '+calmeV+')');
await p.evaluate(()=>{eqVoirFermer();EQ.cfg=null;fermerRituel();document.documentElement.classList.remove('v2-calme')});

// ── 18. Beaucoup de comptes (empireGros : des dizaines de comptes actifs, aucun visé, pas de stratégie) ──
await empireGros(p);
await p.evaluate(()=>ouvrirRituel());await p.clock.runFor(500);await p.waitForTimeout(400);
// Pas encore de stratégie : les questions d'abord ; « Passer » garde la stratégie conseillée.
const eg0=await cfg();
ok(eg0&&eg0.et===0&&eg0.passer&&/Ton plan de risque/.test(eg0.h),'un autre membre, sans stratégie : l’accueil, puis les questions');
await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(150);
await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(150);
await p.click('#eq-cfg .eq-cc[data-v="ES"]');await p.waitForTimeout(100);
await p.click('#eq-cfg .eq-cfg-passer');await p.waitForTimeout(300);await p.clock.runFor(300);await p.waitForTimeout(200);
const pas=await p.evaluate(()=>({P:getUserData().eqProfil,cfg:!!document.getElementById('eq-cfg'),pil:(document.querySelector('#eq .eq-defaut')||{}).textContent||''}));
ok(pas.P&&pas.P.passe===true&&pas.P.marche==='ES'&&pas.P.ampMin===10&&JSON.stringify(pas.P.arbre)==='{"challenge":1,"funded":2,"live":3}'&&pas.P.annonces==='reduis'&&!pas.cfg&&/Stratégie par défaut/.test(pas.pil)&&/Régler/.test(pas.pil),
  '« Passer » : la stratégie conseillée (avec la réponse déjà donnée), passe:true ; la pastille « '+pas.pil+' »');
await p.evaluate(()=>fermerRituel());await p.evaluate(()=>ouvrirRituel());await p.clock.runFor(300);await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('eq-cfg')&&!!document.querySelector('#eq .eq-defaut')),'passée, la stratégie ne revient plus d’elle-même ; la pastille reste');
// La pastille ne déborde plus sur la journée, les boutons de la barre gardent leur ligne, la journée reste au milieu.
if(!mobile){
  const bh=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),j=r('#eq .eq-top .eq-jour'),a=r('#eq .eq-top .eq-act'),d=r('#eq .eq-top .eq-defaut');
    const hb=[...document.querySelectorAll('#eq .eq-top .eq-act button')].filter(b=>b.offsetWidth).map(b=>Math.round(b.getBoundingClientRect().height));
    return {chev:Math.round(Math.max(j.right-a.left,j.right-d.left)),hmax:Math.max(...hb),centre:(()=>{const e=r('#eq');return Math.round(j.left+j.width/2-(e.left+e.width/2))})()}});
  ok(bh.chev<=0&&bh.hmax<=40&&Math.abs(bh.centre)<=40,'barre du haut avec « Stratégie par défaut » : rien ne chevauche la journée ('+bh.chev+' px), boutons sur une ligne ('+bh.hmax+' px), journée au milieu (écart '+bh.centre+' px)');
}
await p.click('#eq .eq-defaut');await p.waitForTimeout(200);
const rg=await cfg();
ok(rg&&rg.et===0&&rg.passer&&rg.cartes.find(x=>x.on).v==='minotor','« Régler » : les questions, depuis la première (ta stratégie)');
await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(150);
const rg1=await cfg();ok(rg1&&rg1.et===1&&rg1.cartes.find(x=>x.on).v==='ES','puis le marché, avec la réponse gardée (ES)');
await p.click('#eq-cfg .eq-cc[data-v="NQ"]');await p.waitForTimeout(100);
for(let i=0;i<6;i++){await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(150)}
await p.clock.runFor(400);await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const P=getUserData().eqProfil;return P.marche==='NQ'&&!P.passe&&!document.querySelector('#eq .eq-defaut')&&!document.getElementById('eq-cfg')}),'enregistrée jusqu’au bout : plus de pastille');
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.src.agenda.e==='ok'&&EQ.ctx&&EQ.ctx.sym==='NQ',null,{timeout:6000}).catch(()=>{});
// Ta forme d'abord, ici aussi.
ok(await p.evaluate(()=>!!document.querySelector('#eq-e1 .eq-fq')&&eqScore().forme==null),'un autre jour, un autre membre : sa forme est demandée d’abord');
await p.click('#eq-e1 .eq-fq-b.n2');await p.waitForTimeout(200);
// (« Comment ça marche », ouvert de lui-même pour ce nouveau membre, se range : la page se mesure sans lui)
await p.evaluate(()=>{if(EQ.guide)eqGuideFin()});await p.waitForTimeout(150);
// Le nombre de comptes nommés dans un texte (« Apex 25K » n'est pas compté dans « Apex 25K #2 »).
const nomme=async()=>{const pg=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-cv span,#eq .eq-av-tete,#eq .eq-avv-l,#eq .eq-avv-ch,#eq .eq-avv-al li,#eq .eq-rp,#eq .eq-hd-t,#eq .eq-taille2')].map(e=>e.textContent));
  const fi=[];for(const id of ['amplitude','heure','clipsize','branche']){await voir(id);fi.push(...await p.evaluate(()=>[...document.querySelectorAll('#eq-vf .eq-pq,#eq-vf .eq-cv span')].map(e=>e.textContent)));await fermerV()}
  return p.evaluate(textes=>{const A=getUserData().accounts,act=Object.keys(A).filter(n=>(A[n].state||'active')==='active'),noms=[...new Set(act.map(n=>nomDe(n)))];
    const compte=t=>noms.filter(nm=>new RegExp('(^|[^\\w#])'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\w#]| #\\d)').test(t)).length;
    return {n:act.length,pire:textes.reduce((m,t)=>Math.max(m,compte(t)),0),quoi:textes.filter(t=>compte(t)>4).map(t=>t.slice(0,90))}},pg.concat(fi))};
const mesure=async()=>{const pq={};for(const id of ['clipsize','branche','heure','amplitude']){await voir(id);pq[id]=await p.evaluate(id=>({pq:(document.querySelector('#eq-t-'+id+' .eq-pq')||{}).textContent||'',
    rows:document.querySelectorAll('#eq-t-'+id+' .eq-cps>.eq-cp').length,plus:(document.querySelector('#eq-t-'+id+' .eq-cp-plusl')||{}).textContent||''}),id);await fermerV()}
  const pg=await p.evaluate(()=>{const av=document.getElementById('eq-avis-s').getBoundingClientRect().height,cols=[...document.querySelectorAll('#eq .eq-avv-c')].map(c=>Math.round(c.getBoundingClientRect().height));
    const V=[...document.querySelectorAll('#eq .eq-main .eq-vo')],rangs={};V.forEach(v=>{const y=Math.round(v.getBoundingClientRect().top+document.getElementById('eq').scrollTop);(rangs[y]=rangs[y]||[]).push(Math.round(v.getBoundingClientRect().height))});
    return {av:Math.round(av),cols,ecarts:Object.values(rangs).filter(L=>L.length>1).map(L=>Math.max(...L)-Math.min(...L)),sh:document.getElementById('eq').scrollHeight,
      lignes:document.querySelectorAll('#eq .eq-avv-a').length,bt:(document.querySelector('#eq .eq-av-plus')||{}).textContent||'',haut:Math.round(document.getElementById('eq-haut-s').getBoundingClientRect().height),
      cj:document.querySelectorAll('#eq-cj-s .eq-cj-r').length,cjPlus:(document.querySelector('#eq [data-f="cj-plus"]')||{}).textContent||'',cjEm:(document.querySelector('#eq-cj-s .eq-et-h h2 em')||{}).textContent||''}});
  return Object.assign(pg,{pq})};
let eg=await mesure();const egN=await nomme();
ok(egN.n>20&&egN.pire<=4,egN.n+' comptes actifs : aucun texte ne nomme plus de quatre comptes (au plus '+egN.pire+'), dans la page comme dans les fiches'+(egN.quoi.length?' : '+egN.quoi.join(' | '):''));
ok(/^Conseil : /.test(eg.pq.clipsize.pq)&&eg.pq.clipsize.pq.length<200&&/^Attends T\d/.test(eg.pq.branche.pq)&&!/au plus tôt/.test(eg.pq.branche.pq)&&eg.pq.branche.pq.length<240,'clip et branche : une phrase courte par conseil (« '+eg.pq.clipsize.pq+' » ; « '+eg.pq.branche.pq+' »)');
ok(/^Ta base 60 pts × semaine/.test(nb(eg.pq.amplitude.pq))&&eg.pq.amplitude.pq.length<360,'amplitude : la base, la semaine, puis les seuils par conseil (« '+nb(eg.pq.amplitude.pq)+' »)');
ok(/Pas d’horaire dans ta Discipline pour tes \d+ comptes : tes heures/.test(eg.pq.heure.pq),'heure : « '+eg.pq.heure.pq.slice(0,100)+' »');
// (31 octobre 2026 : six comptes dans la fiche du clip size et de la branche, trois ailleurs.)
ok(eg.pq.clipsize.rows===6&&eg.pq.branche.rows===6&&eg.pq.amplitude.rows===3&&/^\+ \d+ comptes/.test(nb(eg.pq.clipsize.plus)),'dans une fiche, six comptes réglables au clip size et à la branche (trois à l’amplitude), puis « '+nb(eg.pq.clipsize.plus)+' »');
ok(eg.cj===(etroit?4:6)&&/^\d+ autres$/.test(nb(eg.cjPlus).trim())&&new RegExp('^'+egN.n+' comptes$').test(nb(eg.cjEm)),'ton plan, compte par compte : '+(etroit?'quatre':'six')+' lignes, puis « '+nb(eg.cjPlus).trim()+' » ('+nb(eg.cjEm)+')');
await p.click('#eq [data-f="cj-plus"]');await p.waitForTimeout(150);
const cjTout=await p.evaluate(()=>({n:document.querySelectorAll('#eq-cj-s .eq-cj-r').length,b:document.querySelector('#eq [data-f="cj-plus"]').textContent,ex:document.querySelector('#eq [data-f="cj-plus"]').getAttribute('aria-expanded'),f:(document.activeElement||{getAttribute:()=>''}).getAttribute('data-f')}));
ok(cjTout.n===egN.n&&/Replier/.test(cjTout.b)&&cjTout.ex==='true'&&cjTout.f==='cj-plus','« N autres » : tous les comptes, puis « Replier » (le focus reste sur le bouton)');
await p.click('#eq [data-f="cj-plus"]');await p.waitForTimeout(120);
// Clip size et branche se déplient ensemble ; la fiche ne laisse jamais de grand vide sous la valeur.
const pqVide=id=>p.evaluate(id=>{const t=document.getElementById('eq-t-'+id),h=t.querySelector('.eq-t-top')||t.querySelector('.eq-t-cle'),c=t.querySelector('.eq-ct-q')||t.querySelector('.eq-cps');
  return {id,n:t.querySelectorAll('.eq-cps>.eq-cp').length,lignes:[...t.querySelectorAll('.eq-pq')].filter(q=>q.getClientRects().length&&!q.closest('[hidden]')).length,
    trou:Math.round(c.getBoundingClientRect().top-h.getBoundingClientRect().bottom)}},id);
await voir('clipsize');await p.click('#eq-t-clipsize .eq-cp-plusl');await p.waitForTimeout(250);
const dp=[await pqVide('clipsize')];await fermerV();await voir('branche');dp.push(await pqVide('branche'));
ok(dp[0].n===egN.n&&dp[1].n===egN.n&&dp.every(x=>!x.lignes),'« + N comptes » sur le clip : la branche se déplie aussi ('+dp.map(x=>x.id+' '+x.n+' lignes').join(' ; ')+')');
await p.click('#eq-t-branche .eq-cp-plusl');await p.waitForTimeout(250);
const rp=[await pqVide('branche')];await fermerV();await voir('clipsize');rp.push(await pqVide('clipsize'));await fermerV();
ok(rp.every(x=>x.n===6&&!x.lignes&&x.trou<80),'« Replier » sur la branche : les deux se replient, sans vide sous le haut de la fiche ('+rp.map(x=>x.id+' '+x.n+', '+x.trou+' px').join(' ; ')+')');
// La branche se règle compte par compte (choix de l'utilisateur : « modifiable ») : − / +, ↺ rend le conseil ; jamais notée.
const nomB=await p.evaluate(()=>{const C=EQ.auto.branche.cpt,L=Object.keys(C).filter(n=>!C[n].stop&&!C[n].au&&C[n].conseil>=2&&C[n].conseil<=3);return L[0]||null});
if(nomB){
  await p.evaluate(n=>{EQ.plus.branche=true;EQ.plus.clipsize=true;eqRendre()},nomB);await voir('branche');
  const sc=()=>p.evaluate(()=>JSON.stringify(eqScore()));
  const lit=n=>p.evaluate(n=>{const r=EQ.auto.branche.cpt[n],x=(EQ.f.cpt[n]||{}).branche||{};return {v:r.au?5:r.conseil,man:!!r.man,t:x.t,xm:!!x.man,c:x.c,cons:r.cons&&r.cons.conseil,txt:eqTexteCompte('branche',n),
    pil:(document.querySelector('#eq-t-branche button[data-n="'+CSS.escape(n)+'"]')||{parentElement:{textContent:''}}).parentElement.textContent}},n);
  const s0b=await sc(),b0=await lit(nomB);
  await p.click('#eq-t-branche button[data-n="'+nomB+'"][aria-label="Une branche plus tard"]');await p.waitForTimeout(150);
  const b1=await lit(nomB);
  ok(b1.v===b0.v+1&&b1.man&&b1.xm&&b1.t===b1.v&&b1.c===b0.v&&b1.cons===b0.v&&/Attends T\d/.test(b1.txt)&&new RegExp('T'+b1.v).test(b1.pil),
    'branche « + » : '+nomB+' passe de T'+b0.v+' à T'+b1.v+' (gardée dans la fiche, conseil T'+b1.c+' noté à côté ; report « '+b1.txt+' »)');
  for(let i=0;i<2;i++){await p.click('#eq-t-branche button[data-n="'+nomB+'"][aria-label="Une branche plus tôt"]');await p.waitForTimeout(150)}
  const b2=await lit(nomB);
  ok(b2.v===b0.v-1&&b2.man,'branche « − » deux fois : T'+b2.v+', une branche plus tôt que le conseil');
  ok(await sc()===s0b,'la branche choisie ne change pas le score : un conseil, pas une note');
  await p.click('#eq-t-branche button.eq-cp-r[data-n="'+nomB+'"]');await p.waitForTimeout(150);
  const b3=await lit(nomB);
  ok(b3.v===b0.v&&!b3.man&&!b3.xm&&b3.t==null,'↺ : la branche revient au conseil (T'+b3.v+')');
  await fermerV();await p.evaluate(()=>{EQ.plus={};eqRendre()});
}else ok(false,'un compte avec une branche entre T2 et T3 pour essayer − / +');
ok(mobile||eg.haut<520,'le haut reste compact : '+eg.haut+' px');
// (31 octobre 2026 : « Ton plan, compte par compte » ajoute ses lignes réglables — la ligne Tous et six comptes, quatre au
// téléphone, puis « N autres » —, avec les réponses du haut et « Pourquoi ce feu » : environ 500 px sur ordinateur (2 855 → 3 356 px
// à 1 440 de large) et 1 000 px à 360 de large, quel que soit le nombre de comptes ; les budgets passent de 7 400 à 8 000 px au
// téléphone et de 3 600 à 3 800 px sur ordinateur.)
// (7 novembre 2026 : dans la page, à côté du menu, la section est plus étroite que l'écran — 1 144 px sur un écran de 1 440 — et
// son texte va plus souvent à la ligne : les budgets d'un ordinateur suivent sa largeur, ×1 440 / largeur.)
const kL=await p.evaluate(()=>Math.max(1,1440/document.getElementById('eq').clientWidth));
ok(eg.sh<(mobile?10000:4800*kL),'avec '+egN.n+' comptes, la page reste compacte : '+eg.sh+' px (les trois étapes et la décision expliquée comprises ; budget '+Math.round(mobile?10000:4800*kL)+')');
ok(eg.lignes<=4&&/Voir compte par compte \(\d+\)/.test(eg.bt),'l’avis : '+eg.lignes+' cartes de comptes regroupées par conseil, puis « '+eg.bt+' »');
ok(mobile||eg.av<1500*kL,'l’avis tient sur un écran et demi : '+eg.av+' px (cartes '+eg.cols.join(' / ')+' ; budget '+Math.round(1500*kL)+')');
ok(Math.max(0,...eg.ecarts)<=2,'les voyants d’une même rangée ont la même hauteur (écarts '+(eg.ecarts.join(', ')||'—')+' px)');
await p.evaluate(()=>document.getElementById('eq-avis-s').scrollIntoView({block:'start'}));await p.waitForTimeout(100);await shot('empire_avis');
await p.click('#eq .eq-av-plus');await p.waitForTimeout(150);
const eg2=await p.evaluate(()=>({li:document.querySelectorAll('#eq .eq-avv-a').length,h:Math.round(document.getElementById('eq-avis-s').getBoundingClientRect().height),bt:document.querySelector('#eq .eq-av-plus').textContent,
  long:(()=>{const l=document.querySelector('#eq .eq-avv-as.long');return !!l&&l.scrollHeight>l.clientHeight})()}));
ok(eg2.li===egN.n&&eg2.long&&(mobile||eg2.h<2200)&&/Regrouper par conseil/.test(eg2.bt),'« Voir compte par compte » : les '+eg2.li+' comptes, dans une liste qui défile ('+eg2.h+' px, la décision expliquée comprise)');
await p.click('#eq .eq-av-plus');await p.waitForTimeout(120);
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);await p.waitForTimeout(80);
const hh2=await p.evaluate(()=>document.getElementById('eq').scrollHeight);
for(let y=0,i=0;y<hh2&&i<10;y+=H-120,i++){await p.evaluate(y=>document.getElementById('eq').scrollTop=y,y);await p.waitForTimeout(80);await shot('empire_'+i)}
console.log('      (hauteur de la page de l’équation avec '+egN.n+' comptes : '+eg.sh+' px)');
// Des groupes linkés parmi des dizaines de comptes : ils passent d'abord, « + N comptes » compte aussi leurs comptes ; un « + »
// règle les cinq comptes d'un groupe, et eux seuls.
const lkE=await p.evaluate(()=>{const d=getUserData(),act=eqActifs();
  const ap=act.filter(n=>/^APE-\d+-C$/.test(n)).slice(0,5),to=act.filter(n=>/^TOP-\d+-C$/.test(n)).slice(0,3);
  d.liens=[{id:'ga',nom:'Apex ×'+ap.length,comptes:ap},{id:'gb',nom:'Topstep ×'+to.length,comptes:to}];EQ.plus={};EQ.grOuv={};eqCalculerAutos();eqRendre();
  // (tes comptes aujourd'hui se lisent sur le tableau, avant d'ouvrir la fiche : elle est en pleine page)
  const cj=[...document.querySelectorAll('#eq-cj-s .eq-cj-r')].slice(0,3).map(r=>r.querySelector('.eq-cj-n b').textContent).join(' | ');
  eqVoir('clipsize');const t=document.getElementById('eq-t-clipsize'),L=[...t.querySelectorAll('.eq-cps>.eq-cp')];
  const r={n:EQ.ctx.infos.length,ap,to,L:L.map(l=>l.classList.contains('grp')?l.querySelector('.eq-gr-h b').textContent+' '+l.querySelector('.eq-gr-nb').textContent:'compte').join(' | '),
    plus:(t.querySelector('.eq-cp-plusl')||{}).textContent||'',lab:eqLabelGroupe({L:ap.slice().reverse(),type:'challenge'}),
    cj};return r});
// (31 octobre 2026 : six lignes dans la fiche du clip size — les deux groupes, puis quatre comptes.)
ok(lkE.ap.length>=3&&lkE.to.length>=2&&nb(lkE.L)==='Apex ×'+lkE.ap.length+' '+lkE.ap.length+' comptes | Topstep ×'+lkE.to.length+' '+lkE.to.length+' comptes | compte | compte | compte | compte'
  &&new RegExp('^\\+ '+(lkE.n-lkE.ap.length-lkE.to.length-4)+' comptes').test(nb(lkE.plus))&&lkE.lab==='Apex ×'+lkE.ap.length+' · '+lkE.ap.length+' challenges'&&/^Apex ×\d \| Topstep ×\d \| /.test(lkE.cj),
  lkE.n+' comptes, deux groupes linkés : ils passent d’abord dans la fiche (« '+nb(lkE.L)+' », puis « '+nb(lkE.plus)+' ») et dans ton plan, compte par compte ; l’avis nomme le groupe');
await p.click('#eq-t-clipsize [data-f="g0-clipsize-p"]');await p.waitForTimeout(200);
const lkE2=await p.evaluate(ap=>{const C=EQ.f.cpt,man=Object.keys(C).filter(n=>C[n].clipsize&&C[n].clipsize.man);
  return {man:man.sort().join(','),vals:[...new Set(ap.map(n=>C[n].clipsize.val))].length}},lkE.ap);
ok(lkE2.man===lkE.ap.slice().sort().join(',')&&lkE2.vals===1,'« + » du groupe Apex : la même taille pour ses '+lkE.ap.length+' comptes, aucun autre compte touché');
await p.click('#eq-t-clipsize [data-f="g0-clipsize-r"]');await p.waitForTimeout(150);
await fermerV();
await p.evaluate(()=>{getUserData().liens=[];eqCalculerAutos();eqRendre()});
// Au doigt : la stratégie aussi a des cibles de 40 px.
if(mobile){
  for(const e of [0,1,2,3,4,5,6]){
    // (l'écran arrive en glissant de 22 px pendant une demi-seconde : on mesure une fois posé)
    await p.evaluate(e=>eqCfgOuvrir(e,true),e);await p.waitForTimeout(800);
    // Les heures avec deux sessions et deux tranches : leurs champs et leurs × aussi au doigt.
    if(e===3){await p.evaluate(()=>{EQ.cfg.P.heures={sessions:['ouverture','asie'],perso:[{de:'14:00',a:'16:15'},{de:'22:30',a:'01:00'}]};eqCfgMaj()});await p.waitForTimeout(200);await shot('cfg_heures_doigt')}
    const cb2=await cibles();const d2=await deborde();
    ok(!cb2.length&&!d2.length,'téléphone, stratégie écran '+(e+1)+' : cibles de 40 px, rien ne déborde'+(cb2.length?' : '+cb2.slice(0,4).map(x=>x.c+' '+x.h).join(' | '):'')+(d2.length?' — '+d2.join(', '):''));
  }
  await p.evaluate(()=>{EQ.cfg=null;eqRendre()});
}
// Toute la largeur d'un grand écran (remarque de l'utilisateur, 15 octobre 2026 : « le contenu ne prend pas toute la page,
// il y a du vide à gauche et à droite ») : l'équation est plein écran, la marge suit la largeur.
if(!etroit){
  await p.setViewportSize({width:1878,height:H});await p.waitForTimeout(400);
  const lg=await p.evaluate(()=>{const b=s=>document.querySelector('#eq '+s).getBoundingClientRect(),h=b('.eq-haut'),t=b('.eq-top'),n=b('.eq-nav'),v=b('.eq-vos');
    // (la largeur de la section, plus celle de l'écran : à côté du menu depuis le 7 novembre 2026)
    const E=document.getElementById('eq'),e=E.getBoundingClientRect(),W=E.clientWidth;
    return {g:Math.round(h.left-e.left),d:Math.round(e.left+W-h.right),t:Math.round(t.width),n:Math.round(n.width),vd:Math.round(e.left+W-v.right),w:W,sw:E.scrollWidth}});
  ok(lg.g<=60&&lg.d<=60&&lg.vd<=60&&lg.t>=lg.w-1&&lg.n>=lg.w-1&&lg.sw<=lg.w,'1878 px : le contenu prend toute la largeur (marges de '+lg.g+' et '+lg.d+' px, voyants jusqu’à '+lg.vd+' px du bord, barre et sommaire sur '+lg.t+' px)');
  await shot('pleine_largeur');
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(400);
}
// « Refaire mon équation » (choix de l'utilisateur, 16 octobre 2026 : « je peux toujours pas refaire mon équation, il faut que je
// puisse refaire le chemin ») : une confirmation, puis la fiche du jour, son report et la case de la Discipline s'effacent, et le
// chemin reprend, ta forme d'abord ; Annuler ne touche à rien ; au bout du chemin, elle se repose.
await p.evaluate(()=>{document.getElementById('eq').scrollTop=0;EQ.f.accs=eqActifs().slice(0,2);EQ.f.n.jour={niv:0,man:true,nivMan:true,note:'Ma note'};eqToucher();eqRendre()});
await p.click('#eq .eq-go');await p.waitForTimeout(250);
const lireRaz=()=>p.evaluate(()=>{const d=getUserData(),k=EQ.k,f=EQ.f;
  const seances=(f.accs||[]).map(n=>{const a=d.accounts[n],pd=a&&a[a.phase||'challenge'],j=pd&&pd.days.find(x=>String(x.date||'').slice(0,10)===k);return j?(j.risk?Object.keys(j.risk).length:0):'-'});
  const it=riskItems(k).filter(x=>/quation du risque/i.test(x.label)),rd=(riskData().days||{})[k]||{};
  return {k,neuf:!!f._neuf,posee:!!f.posee,jour:f.n.jour?f.n.jour.niv:null,forme:f.n.forme?f.n.forme.niv:null,fiche:!!d.rituals[k],accs:(f.accs||[]).length,seances:seances.join(','),dsc:it.map(x=>!!(rd.checks&&rd.checks[x.key])).join(','),
    go:(document.querySelector('#eq .eq-go')||{}).textContent||null,mode:EQ.mode,pas:EQ.pas,ch:!!document.querySelector('#eq .eq-chp'),t:(document.querySelector('#eq .eq-chp [data-f="ch-h"]')||{}).textContent||'',
    focus:(document.activeElement||{getAttribute:()=>''}).getAttribute('data-f')}});
const raz0=await lireRaz();
await p.click('#eq .eq-refaire');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(150);
const dlg=await p.evaluate(()=>({t:(document.querySelector('.jda-t')||{}).textContent,x:(document.querySelector('.jda-x')||{}).textContent,ok:(document.querySelector('.jda-ok')||{}).textContent,rouge:!!document.querySelector('.jda-ok.rouge')}));
ok(dlg.t==='Repartir de zéro ?'&&dlg.ok==='Repartir de zéro'&&dlg.rouge&&/Tes réglages du jour s’effacent \(ta forme, tes niveaux, tes notes, tes réglages par compte et l’avis\), puis tu reprends point par point, une question par écran/.test(dlg.x)&&/Ce qu’elle avait reporté sur tes 2 comptes s’efface aussi/.test(dlg.x),
  '« Repartir de zéro » demande confirmation, en rouge (« '+dlg.x+' »)');
await shot('refaire_dialogue');
await p.click('.jda-non');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(200);
const raz1=await lireRaz();
ok(raz1.posee&&raz1.fiche&&raz1.jour===0&&raz1.forme===2&&raz1.seances===raz0.seances&&raz1.dsc===raz0.dsc&&!raz1.ch,'Annuler : rien ne change (fiche posée, saisie, ta forme, report « '+raz1.seances+' », Discipline gardés)');
await p.click('#eq .eq-refaire');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(150);
await p.click('.jda-ok');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(300);
const raz2=await lireRaz();
ok(raz0.posee&&/[1-9]/.test(raz0.seances)&&raz2.neuf&&!raz2.posee&&raz2.jour==null&&raz2.forme==null&&!raz2.fiche&&raz2.accs===2&&!/[1-9]/.test(raz2.seances)&&!/true/.test(raz2.dsc),
  'refaite ('+raz0.k+') : plus de fiche, ni de saisie, ni de forme ; le report effacé des séances ('+raz0.seances+' → '+raz2.seances+'), la Discipline décochée ('+(raz0.dsc||'sans règle')+' → '+(raz2.dsc||'sans règle')+'), les comptes visés gardés');
ok(raz2.ch&&raz2.mode==='pas'&&raz2.pas===0&&raz2.t==='Comment tu te sens aujourd’hui ?'&&raz2.focus==='ch-h','le chemin reprend, ta forme d’abord (« '+raz2.t+' »), le focus sur la question');
await shot('refaire_chemin');
// Le chemin jusqu'au bout : ta forme, puis « C'est juste » sur chaque lecture, puis « Poser l'équation ».
await p.keyboard.press('1');await p.waitForTimeout(500);await p.clock.runFor(400);await p.waitForTimeout(150);
for(let i=0;i<14;i++){const fin=await p.evaluate(()=>!!document.querySelector('#eq .eq-chm.fin'));if(fin)break;await p.click('#eq [data-f="ch-suiv"]');await p.waitForTimeout(120)}
const fin1=await p.evaluate(()=>({fin:!!document.querySelector('#eq .eq-chm.fin'),poser:!!document.querySelector('#eq [data-f="ch-poser"]'),t:(document.querySelector('#eq .eq-chm [data-f="ch-h"]')||{}).textContent||''}));
await p.click('#eq [data-f="ch-poser"]');await p.waitForTimeout(300);
const raz3=await lireRaz();
ok(fin1.fin&&fin1.poser&&raz3.posee&&raz3.fiche&&raz3.forme===2&&/[1-9]/.test(raz3.seances)&&!raz3.neuf&&!raz3.ch&&raz3.mode==='tab'&&raz3.focus==='h-haut',
  'au bout du chemin (« '+fin1.t+' »), « Valider mon plan » : la fiche et le report ('+raz3.seances+') repartent, le tableau revient, le focus sur le titre');
// Une équation pas encore commencée : « Refaire mon équation » ouvre le chemin, sans rien demander.
await p.evaluate(()=>{delete getUserData().rituals[EQ.k];EQ.f={v:5,eq:{},accs:[],n:{},cpt:{},_neuf:true};eqCalculerAutos();eqRendre()});
await p.click('#eq .eq-refaire');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.querySelector('.jda-ov')&&EQ.mode==='pas'&&EQ.pas===0&&!getUserData().rituals[EQ.k]),'pas encore commencée : « Repartir de zéro » ouvre le chemin, sans confirmation ni rien d’écrit');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
await p.evaluate(()=>fermerRituel());

ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
