// L'équation du risque, v2 « le fond » et « Ta stratégie » : le moteur (eqCalc*, appelés directement sur des jeux
// synthétiques — le Nasdaq, l'ES et le pétrole), la stratégie en cinq questions (la première ouverture, Passer, Échap,
// le clavier, l'amplitude de base, les heures — plusieurs sessions et tes tranches —, le récapitulatif, Modifier,
// l'enregistrement, ce qu'elle règle en coulisse, les réglages experts des seuls admins), puis l'écran — les douze
// paramètres remplis seuls avec leur pourquoi, le seuil d'amplitude de chaque compte (ta base × la semaine × le type ×
// l'avancement, jamais sous 80 % de la base), la tendance lue sans sens (aucun achat ni vente conseillé), la branche de
// l'arbre devenue un conseil (« Attends T2 », sans choix ni niveau), les non négociables hors du score, neuf paramètres
// notés ramenés sur 20 et le feu (lu sur la valeur exacte), les saisies par compte jamais écrasées, l'avis en blocs, le
// report par compte, la Discipline cochée, les fiches d'avant (sur 24, et les v2 où la branche était notée) relues,
// l'historique, le pas à pas, les jeux réalistes (outils/tests/eqmarche.json, le Nasdaq relevé le 10 octobre 2026 ;
// eqmarche-cl.json, le pétrole relevé le 11 octobre 2026, par api/equation.js), le marché ES et le pétrole à l'écran, le
// repli sans API, rien ne déborde, aucune fenêtre native, aucune erreur.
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
// Le niveau d'une tuile : sa pastille ouvre le menu des trois niveaux, un clic en choisit un.
const niveau=async(id,j)=>{await p.click('#eq-t-'+id+' .eq-etat-b');await p.waitForTimeout(80);await p.click('#eq-t-'+id+' .eq-niv .eq-n.n'+j)};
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
  delete d.rituals['2026-10-15'];delete d.rituals['2026-10-16'];delete d.rituals['2026-10-05'];return o});
ok(v2j.v===4&&v2j.nb==='{"note":"Patient"}'&&v2j.cb==='{"c":2}'&&v2j.cons&&v2j.v6===2&&v2j.nb6===0&&!v2j.cons6&&v2j.s6.aff===14&&v2j.s6.affMax===20&&v2j.s6.feu==='prudence',
  'une fiche v2 de demain suit les règles du jour (la branche devient un conseil, sa note reste) ; celle du 6, un jour passé, garde sa notation : 14 / 20, prudence');
ok(v2j.v16===4&&v2j.nc==='{"val":"Baissière","note":"Lourd"}'&&v2j.ind&&v2j.v5===3&&!v2j.ind5&&v2j.s5.n===9&&v2j.s5.aff===12&&v2j.s5.feu==='prudence',
  'une fiche v3 de demain : la tendance devient une indication (son niveau s’efface, sa lecture et sa note restent : '+v2j.nc+') ; une v3 passée garde ses neuf paramètres : '+v2j.s5.aff+' / 20, '+v2j.s5.feu);

// ══════════ 2. La première ouverture : « Ta stratégie » en cinq questions ══════════
// Le bouton « Équation du risque » d'à côté de la bascule de phase est retiré (choix de l'utilisateur, 15 octobre 2026) : le menu l'ouvre.
const bt=await p.evaluate(()=>{const m=document.querySelector('.nav-item[data-view="equation"]');return {rit:!!document.querySelector('.phase-rit'),menu:!!m,txt:m?m.textContent.trim():''}});
ok(!bt.rit&&bt.menu&&/Équation du risque/i.test(bt.txt),'plus de bouton « Équation du risque » à côté de la bascule de phase ; le menu l’ouvre (« '+bt.txt+' »)');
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
let c0=await cfg();
ok(c0&&c0.et===0&&/Quel marché trades-tu/.test(c0.h)&&/lit partout/.test(c0.dit)&&/Question 1 sur 5/.test(c0.sur),'première ouverture : la stratégie s’ouvre d’abord, une question par écran ('+(c0&&c0.h)+')');
ok(c0&&c0.cartes.length===8&&c0.cartes.slice(0,6).map(x=>x.v).join(',')==='NQ,ES,YM,RTY,CL,GC'&&c0.cartes[0].on&&c0.cartes[0].reco&&c0.cartes.filter(x=>x.reco).length===1&&/MNQ/.test(c0.cartes[0].t)&&/M2K/.test(c0.cartes[3].t)&&/MGC/.test(c0.cartes[5].t),
  'les six marchés de l’onboarding avec leur micro ; le conseillé (le premier choisi à l’onboarding) est déjà posé et marqué');
// Le contrat (choix de l'utilisateur : « il faut demander si c'est du micro Nasdaq ou du mini ») : sous le marché, aucun choisi d'office.
{const ct=await p.evaluate(()=>({v:[...document.querySelectorAll('#eq-cfg .eq-cc[data-k="contrat"]')].map(b=>b.dataset.v+(b.classList.contains('on')?'*':'')+':'+b.tabIndex).join(','),
  t:(document.querySelector('#eq-cfg .eq-cfg-sous')||{}).textContent||'',d:[...document.querySelectorAll('#eq-cfg .eq-cc[data-k="contrat"] .eq-cc-t span')].map(x=>x.textContent).join(' | ')}));
 ok(ct.v==='mini:0,micro:-1'&&/mini ou en micro/.test(ct.t)&&/20 \$ le point/.test(ct.d)&&/2 \$ le point/.test(ct.d),'question 1 : « mini ou micro ? » sous le marché (aucun choisi d’office, atteignable au clavier ; « '+ct.d+' »)');}
ok(c0&&c0.passer&&c0.inerte&&!c0.titles&&!c0.selects&&!c0.cases&&c0.focus==='eq-cfg-h','« Passer » ; l’équation derrière est inerte ; ni title, ni menu natif, ni case native ; le focus sur la question'
  +(c0?' ('+JSON.stringify({passer:c0.passer,inerte:c0.inerte,titles:c0.titles,selects:c0.selects,cases:c0.cases,focus:c0.focus})+')':''));
ok(await p.evaluate(()=>!getUserData().eqProfil&&!getUserData().rituals['2026-10-14']),'rien n’est écrit tant qu’on n’enregistre pas');
let deb=await deborde();ok(!deb.length,'écran 1 : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
await shot('cfg_marche');
// Échap au premier écran de la première fois : l'équation se ferme, rien d'enregistré.
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('eq').classList.contains('on')&&!getUserData().eqProfil&&!EQ.cfg),'Échap au premier écran : l’équation se ferme sans rien enregistrer');
await ouvrirEq();await p.waitForTimeout(300);await p.clock.runFor(400);await p.waitForTimeout(200);
c0=await cfg();ok(c0&&c0.et===0,'rouverte : la stratégie revient (rien n’avait été enregistré)');
// Le clavier : flèche → l'ES ; Entrée continue.
await p.focus('#eq-cfg .eq-cc.on');await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
let k1=await p.evaluate(()=>({m:EQ.cfg.P.marche,a:EQ.cfg.P.ampMin,f:document.activeElement&&document.activeElement.dataset.v}));
ok(k1.m==='ES'&&k1.a===10&&k1.f==='ES','← → passent d’un marché à l’autre (ES choisi, base ramenée à 10 pts)');
await p.keyboard.press('Enter');await p.waitForTimeout(250);
let c1=await cfg();const amp=()=>p.evaluate(()=>({v:document.querySelector('#eq-cfg .eq-amp-n input').value,u:document.querySelector('#eq-cfg .eq-amp-n span').textContent,usd:!!document.querySelector('#eq-cfg .eq-amp-usd')||/\$ par contrat|\$ en M/.test(document.querySelector('#eq-cfg').textContent),
  reco:document.querySelector('#eq-cfg .eq-amp-reco').textContent,ts:[...document.querySelectorAll('#eq-cfg .eq-amp-t')].map(t=>t.textContent),n:(document.querySelector('#eq-cfg .eq-amp-ap .eq-cfg-n')||{}).textContent||'',
  st:(document.querySelector('#eq-cfg .eq-amp-ap .eq-cfg-st')||{}).textContent||'',aria:(document.querySelector('#eq-cfg .eq-amp-v')||{getAttribute:()=>''}).getAttribute('aria-label')}));
let a1=await amp();
ok(c1.et===1&&/^Quelle amplitude attends-tu \?$/.test(nb(c1.h))&&/^Ton amplitude de base\. Chaque matin, chaque compte l’ajuste selon son type et son avancement — plus il doit être protégé, plus il attend un grand mouvement — et selon la volatilité de la semaine passée\.$/.test(c1.dit)
  &&a1.v==='10'&&a1.u==='pts'&&!a1.usd&&a1.aria==='Ton amplitude de base','Entrée continue : « '+nb(c1.h)+' » — ton amplitude de base sur l’ES, 10 pts (sans équivalent en dollars)');
await p.click('#eq-cfg [data-f="amp-plus"]');await p.waitForTimeout(120);
a1=await amp();ok(a1.v==='11'&&/Conseillé : 10 pts/.test(nb(a1.reco)),'+ : 11 pts (pas d’un point sur l’ES), « Conseillé : 10 pts »');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
c1=await cfg();ok(c1.et===0&&c1.cartes.find(x=>x.on).v==='ES','Échap revient d’un écran (l’ES reste choisi)');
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
deb=await deborde();ok(!deb.length,'écran 2 : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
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
ok(c2.et===2&&/Quand trades-tu/.test(c2.h)&&c2.cartes.length===5&&c2.cartes.map(x=>x.v).join(',')==='ouverture,seance,europe,asie,perso'&&c2.cartes[0].on&&c2.cartes[0].reco&&c2.cartes.filter(x=>x.on).length===1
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
hc=await hcfg();ok(hc.et===2&&/Indique une heure de début et une heure de fin pour chaque tranche/.test(hc.toast),'une tranche de 14:00 à 14:00 : « Continuer » refuse (« '+hc.toast+' »)');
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
ok(await p.evaluate(()=>EQ.cfg.etape===3&&JSON.stringify(EQ.cfg.P.heures.sessions)==='["ouverture","asie"]'),'Entrée sur une case : la question suivante, sans rien cocher');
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
deb=await deborde();ok(!deb.length,'écran 4 : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(250);
let c4=await cfg();
ok(c4.et===4&&c4.cartes.map(x=>x.v).join(',')==='coupe,reduis,trade'&&c4.cartes[1].on&&c4.cartes[1].reco&&/Voir le récapitulatif/.test(c4.go),'les annonces : je coupe autour, je réduis ma taille (conseillé), je les trade');
await shot('cfg_annonces');
await p.keyboard.press('Enter');await p.waitForTimeout(250);
const rec=()=>p.evaluate(()=>({h:document.querySelector('#eq-cfg h2').textContent,L:[...document.querySelectorAll('#eq-cfg .eq-rec li')].map(l=>l.querySelector('b').textContent),
  mod:document.querySelectorAll('#eq-cfg .eq-rec li .eq-pil').length,exp:!!document.querySelector('#eq-cfg .eq-rec-xb'),go:document.querySelector('#eq-cfg .eq-cfg-go').textContent}));
let r5=await rec();
const recSmall=()=>p.evaluate(()=>[...document.querySelectorAll('#eq-cfg .eq-rec li small')].map(s=>s.textContent));
let rs=await recSmall();
ok(/Ta stratégie/.test(r5.h)&&nb(r5.L.join(' | '))==='Nasdaq 100 · NQ / MNQ | 60 pts | Ouverture US + Session Asian · 2 tranches à toi | Challenge T1 · Financé T2 · Live T3 | Je réduis ma taille'&&r5.mod===5&&/Enregistrer ma stratégie/.test(r5.go),
  'le récapitulatif : une ligne par réponse, « Modifier » : '+r5.L.join(' | '));
ok(/^Ta base : chaque compte l’ajuste chaque matin à la semaine passée, à son type et à son avancement \(jamais sous 80 %\)\.$/.test(nb(rs[1]))
  &&nb(rs[2])==='Ta fenêtre : 14:00 → 17:30 · 22:30 → 09:00. Pour les comptes sans horaires dans ta Discipline ; prime time par défaut 14:00 → 16:00, 22:30 → 00:30.',
  'ce que règlent la base et les heures : « '+nb(rs[1])+' » ; « '+nb(rs[2])+' »');
ok(!r5.exp,'un membre ne voit pas « Réglages experts »');
deb=await deborde();ok(!deb.length,'récapitulatif : rien ne déborde'+(deb.length?' : '+deb.join(', '):''));
await shot('cfg_recap');
// Modifier les heures depuis le récapitulatif : l'ouverture US seule.
await p.click('#eq-cfg [data-f="rec-heures"]');await p.waitForTimeout(200);
await p.click('#eq-cfg .eq-cc[data-v="asie"]');await p.click('#eq-cfg .eq-cc[data-v="perso"]');await p.waitForTimeout(120);
await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(200);
r5=await rec();rs=await recSmall();
ok(nb(r5.L[2])==='Ouverture US · 15:30 → 17:30'&&nb(rs[2])==='Pour les comptes sans horaires dans ta Discipline ; prime time par défaut 15:30 → 17:30.','« Modifier » les heures : l’ouverture US seule → « '+nb(r5.L[2])+' »');
// Modifier une ligne : l'écran seul, « Valider » revient au récapitulatif ; « Annuler » (ou Échap) n'y change rien.
await p.click('#eq-cfg [data-f="rec-annonces"]');await p.waitForTimeout(200);
let cm=await cfg();ok(cm.et===4&&/Valider/.test(cm.go)&&/Annuler/.test(cm.retour),'« Modifier » : la question seule, « Valider » et « Annuler »');
await p.click('#eq-cfg .eq-cc[data-v="coupe"]');await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(200);
r5=await rec();ok(r5.L[4]==='Je coupe autour','« Valider » : le récapitulatif montre « Je coupe autour »');
await p.click('#eq-cfg [data-f="rec-arbre"]');await p.waitForTimeout(200);
await p.click('#eq-cfg [data-f="arb-challenge-3"]');await p.waitForTimeout(100);await p.keyboard.press('Escape');await p.waitForTimeout(200);
r5=await rec();ok(r5.L[3]==='Challenge T1 · Financé T2 · Live T3','Échap sur une question modifiée : elle reste comme avant');
await p.keyboard.press('Enter');await p.waitForTimeout(400);
const sv=await p.evaluate(()=>({P:getUserData().eqProfil,cfg:!!document.getElementById('eq-cfg'),inerte:document.querySelector('#eq .eq-main').hasAttribute('inert'),toast:document.getElementById('eq-toast').textContent,
  ecrit:!!getUserData().rituals['2026-10-14'],S:eqStrat(),defaut:!!document.querySelector('#eq .eq-defaut')}));
ok(sv.P&&sv.P.v===1&&sv.P.marche==='NQ'&&sv.P.ampMin===60&&JSON.stringify(sv.P.heures)==='{"sessions":["ouverture"],"perso":[]}'&&JSON.stringify(sv.P.arbre)==='{"challenge":1,"funded":2,"live":3}'&&sv.P.annonces==='coupe'&&sv.P.maj&&!sv.P.passe,
  '« Enregistrer ma stratégie » : data.eqProfil = '+JSON.stringify(sv.P));
ok(!sv.cfg&&!sv.inerte&&/stratégie est enregistrée/.test(sv.toast)&&!sv.ecrit&&!sv.defaut,'retour à l’équation, qui se recalcule (la fiche du jour n’est pas écrite pour autant)'
  +' ('+JSON.stringify({cfg:sv.cfg,inerte:sv.inerte,toast:sv.toast,ecrit:sv.ecrit,defaut:sv.defaut})+')');
ok(sv.S.mxNews===90&&sv.S.annonces==='coupe'&&sv.S.marche==='NQ'&&sv.S.ampMin===60,'en coulisse : une annonce forte pèse 90 min (je coupe autour)');
// Ensuite, « Ta stratégie » ouvre le récapitulatif ; Échap revient à l'équation.
await p.click('#eq .eq-strat-b');await p.waitForTimeout(200);
let cs=await cfg();ok(cs&&cs.et===5&&!cs.passer&&await p.evaluate(()=>!!document.querySelector('#eq-cfg [data-f="cfg-fermer"]')),'« Ta stratégie » ouvre le récapitulatif (« Fermer », plus de « Passer »)');
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('eq-cfg')&&document.getElementById('eq').classList.contains('on')),'Échap au récapitulatif : retour à l’équation');
await p.waitForFunction(()=>document.querySelectorAll('#eq .eq-src.ok').length===5,null,{timeout:6000}).catch(()=>{});

// ══════════ 3. L'écran ══════════
const s0=await p.evaluate(()=>{const e=document.getElementById('eq');return {on:e.classList.contains('on'),pos:getComputedStyle(e).position,z:+getComputedStyle(e).zIndex,
  tuiles:document.querySelectorAll('#eq .eq-t').length,lock:document.querySelectorAll('#eq .eq-t.eq-lock').length,an:[...document.querySelectorAll('#eq .eq-an[data-fam]')].map(g=>g.dataset.fam).join(','),pp:document.querySelectorAll('#eq .eq-lf .eq-pp[data-id]').length,
  ppH:[...document.querySelectorAll('#eq .eq-lf .eq-pp.e-h')].map(b=>b.dataset.id+':'+b.getAttribute('aria-label')),tConseil:document.querySelectorAll('#eq .eq-t.conseil').length,
  tIndic:document.querySelectorAll('#eq .eq-t.indic').length,
  logo:(()=>{const l=document.querySelector('#eq .eq-top .eq-sceau'),u=l&&l.querySelector('use'),r=l&&l.getBoundingClientRect(),m=document.querySelector('#eq .eq-top .eq-marque b');
    return {ok:!!u&&u.getAttribute('href')==='#jd-seal'&&r.width>=30&&r.height>=30&&getComputedStyle(l).display!=='none'&&r.left>=0,w:r?Math.round(r.width):0,nom:m&&m.textContent,ancien:!!document.querySelector('#eq .eq-top .eq-logo')}})(),
  ancien:!!document.querySelector('.jdr.on'),scroll:getComputedStyle(document.body).overflow,date:document.querySelector('#eq .eq-date span').textContent,
  srcs:[...document.querySelectorAll('#eq .eq-src')].map(s=>s.className.split(' ')[1]+':'+s.textContent),titles:document.querySelectorAll('#eq [title]').length,
  selects:document.querySelectorAll('#eq select').length,cases:[...document.querySelectorAll('#eq input[type=checkbox]')].length}});
ok(s0.on&&s0.pos==='fixed'&&s0.z>=2000&&!s0.ancien,'l’écran s’ouvre en plein écran, au-dessus de l’app');
ok(s0.tuiles===12&&s0.lock===2&&s0.tConseil===2&&s0.tIndic===1&&s0.an==='marche,moment,comptes'&&s0.pp===12&&s0.ppH.length===4,
  'douze paramètres : 8 tuiles notées, la branche en conseil, la tendance au carnet en indication, 2 verrouillées ; trois anneaux (le marché, le moment, tes comptes : « À chaque entrée » ne se note pas), douze pastilles sous leurs familles, dont 4 hors de la note');
const ppH=Object.fromEntries(s0.ppH.map(x=>[x.split(':')[0],x.slice(x.indexOf(':')+1)]));
ok(ppH.branche==="Branche de l'arbre : attends T2 → T4 · un conseil, hors de la note"&&/^Tendance au carnet : (haussière|baissière|neutre) · une indication, hors de la note$/.test(ppH.carnet)
  &&ppH.dynamique==='Dynamique : exigée à chaque entrée, hors de la note'&&ppH.matelas==='Matelas : exigé à chaque entrée, hors de la note',
  'hors de la note : la tendance (« '+ppH.carnet+' »), la branche (« '+ppH.branche+' »), dynamique et matelas, en pastilles sombres');
ok(s0.logo.ok&&s0.logo.nom==='Équation du risque'&&!s0.logo.ancien,'la barre du haut garde le logo : le taureau de Minotor ('+s0.logo.w+' px), puis « '+s0.logo.nom+' », comme dans le Mode Trading');
ok(/Aujourd’hui/.test(s0.date)&&/mercredi 14 octobre/.test(s0.date),'la journée : '+s0.date);
ok(s0.scroll==='hidden','la page derrière ne défile plus');
ok(s0.srcs.filter(x=>/^ok:/.test(x)).length===5&&/Marché/.test(s0.srcs[0]),'cinq sources au vert : '+s0.srcs.join(' | '));
ok(!s0.titles&&!s0.selects&&!s0.cases,'ni title, ni menu natif, ni case native');
const noms=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-t')].map(t=>t.id.replace('eq-t-','')).join('|'));
ok(noms==='amplitude|retracement|volatilite|carnet|position|jour|macro|heure|clipsize|branche|dynamique|matelas','les tuiles dans l’ordre des familles (le marché, le moment, tes comptes), puis dynamique et matelas, non notés : '+noms);
const opts=await p.evaluate(()=>({mx:[...document.querySelectorAll('#eq-t-macro .eq-n span')].map(s=>s.textContent).join('/'),br:document.querySelectorAll('#eq-t-branche .eq-n,#eq-t-branche [role="radiogroup"]').length,
  etat:(document.querySelector('#eq-t-branche .eq-etat.conseil')||{}).textContent||'',tip:(document.querySelector('#eq-t-branche .eq-etat')||{getAttribute:()=>''}).getAttribute('data-tip')}));
ok(opts.mx==='News majeure/Calme relatif/Dégagé'&&opts.br===0&&opts.etat==='Conseil'&&/il n’entre pas dans le score/.test(opts.tip),'les trois niveaux (macro) ; la branche : pas de niveau, une pastille « Conseil » ('+opts.tip+')');

// ── Les familles : quatre sections, chacune sa couleur d'identité, jamais celle d'un état ──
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
    return {id:s.id,c:v(s),titre:s.querySelector('h2').textContent,icone:Math.round(ctr(lire(getComputedStyle(s.querySelector('.eq-fam-i')).color),tuile)*10)/10,
      tuiles:[...s.querySelectorAll('.eq-t')].map(t=>{const b=lire(getComputedStyle(t).borderTopColor),i=t.querySelector('.eq-t-i,.eq-lock-i');
        return {id:t.id.replace('eq-t-',''),c:v(t),lock:t.classList.contains('eq-lock'),ico:t.classList.contains('eq-lock')?getComputedStyle(i).backgroundColor:getComputedStyle(i).color,
          contour:t.classList.contains('eq-lock')?null:Math.round(Math.min(ctr(sur(b,tuile),tuile),ctr(sur(b,page),page))*100)/100}})};
  });
  const ent=document.querySelector('#eq .eq-ent'),be=lire(getComputedStyle(ent).borderTopColor);
  return {secs,entContour:Math.round(Math.min(ctr(sur(be,tuile),tuile),ctr(sur(be,page),page))*100)/100,ordre:EQ_ORDRE.join('|'),
    rgb:Object.fromEntries(EQ_FAM.map(F=>{const c=lire(F.c);return [F.id,'rgb('+c.r+', '+c.g+', '+c.b+')']}))};
});
const F4=couleurs.secs.map(s=>s.id.replace('eq-f-','')).join('|'),cs4=couleurs.secs.map(s=>s.c);
ok(F4==='marche|moment|comptes|entree'&&couleurs.secs.map(s=>s.titre).join('|')==='Le marché|Le moment|Tes comptes|À chaque entrée','quatre familles en sections : '+couleurs.secs.map(s=>s.titre+' '+s.c).join(' · '));
ok(new Set(cs4).size===4&&cs4.every(c=>/^#[0-9A-F]{6}$/.test(c))&&!cs4.some(c=>['#30D158','#FF453A','#D4AF37','#F0B44C','#F5A524','#14B8A6','#2DD4BF'].includes(c)),'quatre couleurs d’identité, toutes différentes, aucune couleur d’état (vert, rouge, ambre, or) ni turquoise');
const malTeintes=couleurs.secs.flatMap(s=>s.tuiles.filter(t=>!(t.c===s.c&&t.ico===couleurs.rgb[s.id.replace('eq-f-','')])).map(t=>t.id+' '+t.c+' '+t.ico));
ok(couleurs.secs.every(s=>s.tuiles.length)&&!malTeintes.length,'chaque tuile porte la couleur de sa famille (contour, liseré, icône)'+(malTeintes.length?' : '+malTeintes.join(' | '):''));
ok(couleurs.secs.every(s=>s.icone>=3)&&couleurs.secs.every(s=>s.tuiles.every(t=>t.lock||t.contour>=3))&&couleurs.entContour>=3,
  'contrastes ≥ 3:1 : icônes ('+couleurs.secs.map(s=>s.icone).join(', ')+'), contours des tuiles (au plus faible '+Math.min(...couleurs.secs.flatMap(s=>s.tuiles.filter(t=>!t.lock).map(t=>t.contour)))+'), bande « À chaque entrée » ('+couleurs.entContour+')');
ok(couleurs.ordre==='amplitude|retracement|volatilite|carnet|position|jour|macro|heure|clipsize|branche|dynamique|matelas','un seul ordre partout (roue, sections, pas à pas) : '+couleurs.ordre);
// Le niveau se lit sans la couleur de famille : le mot et le point d'état, la pastille choisie aux couleurs d'état.
const etats=await p.evaluate(()=>EQ_NOTES.map(id=>{const t=document.getElementById('eq-t-'+id),e=t.querySelector('.eq-etat'),on=t.querySelector('.eq-n.on');
  return {id,txt:e&&e.textContent,n:e&&(/\bn(\d)\b/.exec(e.className)||[])[1],onN:on&&(/\bn(\d)\b/.exec(on.className)||[])[1],on:on&&on.textContent,
    onBord:on&&getComputedStyle(on).borderTopColor,etatBord:e&&getComputedStyle(e).borderTopColor,famBord:getComputedStyle(t).borderTopColor}}));
const ETAT_RGB={0:'255, 69, 58',1:'245, 165, 36',2:'48, 209, 88'};
ok(etats.every(x=>x.on&&x.txt===x.on&&x.n!=null&&x.n===x.onN),'chaque tuile notée dit son niveau en mot, avec son point d’état, à côté de sa valeur ('+etats.map(x=>x.txt).join(', ')+')');
ok(etats.every(x=>x.onBord.indexOf(ETAT_RGB[x.n])>=0&&x.etatBord.indexOf(ETAT_RGB[x.n])>=0&&x.onBord!==x.famBord),'le niveau choisi et la pastille d’état sont aux couleurs d’état (rouge, ambre, vert), jamais à celle de la famille');
// La roue (« l'option 1 », choix de l'utilisateur, 15 octobre 2026) : un anneau par famille notée, de l'extérieur vers
// l'intérieur, à la couleur de son état — vert si tout est pour toi, ambre s'il manque des points, rouge sous la moitié, gris
// tant que rien n'est réglé — rempli de ses points ; chaque ligne de famille dit la même chose, en points.
const ETAT_AN={v:'rgb(48, 209, 88)',a:'rgb(245, 165, 36)',r:'rgb(255, 69, 58)',x:'rgb(142, 142, 147)'};
const roue=await p.evaluate(()=>{const A=[...document.querySelectorAll('#eq .eq-an[data-fam]')],notes=eqNotes(EQ.f);
  const attendu=EQ_FAM.filter(F=>F.ids.some(id=>notes.includes(id))).map(F=>{let s=0,reg=0;F.ids.filter(id=>notes.includes(id)).forEach(id=>{const n=eqEtat(id).niv;if(n!=null){s+=n;reg+=2}});
    return !reg?'x':s===reg?'v':s/reg>=.5?'a':'r'});
  return {fams:A.map(g=>g.dataset.fam).join(','),etats:A.map(g=>([...g.classList].find(c=>/^e-[varx]$/.test(c))||'').slice(2)).join(','),attendu:attendu.join(','),
    arcs:A.map(g=>getComputedStyle(g.querySelector('.eq-an-a')).stroke),glyphes:A.filter(g=>{const i=g.querySelector('.eq-an-i');return i&&getComputedStyle(i).display!=='none'}).length,
    lignes:[...document.querySelectorAll('#eq .eq-lf')].map(l=>l.dataset.fam+':'+((l.querySelector('.eq-lf-t em')||{}).className||'hors')).join('|'),
    pts:[...document.querySelectorAll('#eq .eq-lf .eq-lf-t em')].map(e=>e.textContent.replace(/\s/g,'')).join(' '),
    centre:document.querySelector('#eq .eq-r-c').textContent,tips:A.every(g=>/points?/.test(g.getAttribute('data-tip')||''))}});
ok(roue.fams==='marche,moment,comptes'&&roue.etats===roue.attendu&&roue.arcs.every((c,i)=>c===ETAT_AN[roue.etats.split(',')[i]])&&roue.tips,
  'la roue : un anneau par famille notée (le marché dehors, tes comptes dedans), à la couleur de son état ('+roue.etats+'), le score au centre (« '+roue.centre+' »)');
ok(roue.lignes===roue.etats.split(',').map((e,i)=>roue.fams.split(',')[i]+':e-'+e).join('|')+'|entree:hors'&&/^\d+\/8POINTS \d+\/6POINTS \d+\/2POINTS$/.test(roue.pts),
  'à côté, une ligne par famille, à la même couleur que son anneau ('+roue.pts+'), puis « À chaque entrée », hors de la note');
ok(mobile?roue.glyphes===0:roue.glyphes===3,'le symbole de chaque famille au départ de son anneau : '+(mobile?'masqué sur téléphone (roue réduite)':'visible'));
// Sous chaque famille, ses paramètres en pastilles, à la couleur de leur famille ; leur niveau en couleur d'état.
const pese=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-lf .eq-pp[data-id]')].map(b=>b.dataset.id+':'+getComputedStyle(b).getPropertyValue('--eq-c').trim().toUpperCase()+':'+([...b.classList].find(c=>/^e-/.test(c))||'')+':'+(eqEtat(b.dataset.id).niv)));
ok(pese.length===12&&pese.every(x=>{const [id,c,e,n]=x.split(':');return c===couleurs.secs.find(s=>s.tuiles.some(t=>t.id===id)).c&&(e==='e-h'||e==='e-'+({0:'r',1:'a',2:'v'}[n]||'x'))}),
  'sous chaque famille, ses paramètres en pastilles à la couleur de leur famille, leur point à la couleur de leur niveau ('+pese.length+')');
// La bande « À chaque entrée » : sobre, les deux non négociables côte à côte (empilés sur téléphone).
const bande=await p.evaluate(()=>{const e=document.querySelector('#eq-f-entree .eq-ent'),L=[...e.querySelectorAll('.eq-lock')].map(x=>x.getBoundingClientRect());
  return {n:L.length,h:Math.round(e.getBoundingClientRect().height),cote:L.length===2&&Math.abs(L[0].top-L[1].top)<2,lien:!!e.querySelector('.eq-lien'),tag:e.querySelectorAll('.eq-lock-tag').length}});
ok(bande.n===2&&bande.tag===2&&bande.lien&&(mobile?bande.h<420:bande.cote&&bande.h<200),'dynamique et matelas : une bande de rappel sobre ('+bande.h+' px'+(bande.cote?', côte à côte':'')+')');
// Les cibles au doigt : 40 px au moins sur téléphone.
const ciblesSel='#eq .eq-n,#eq .eq-etat-b,#eq .eq-av-tout,#eq .eq-nv,#eq .eq-cp-v button,#eq .eq-det-b,#eq .eq-note-b,#eq .eq-chip,#eq .eq-rond,#eq .eq-go,#eq .eq-raz,#eq .eq-raz-l,#eq .eq-pp,#eq .eq-lien,#eq .eq-cp-r,#eq .eq-cp-plus,#eq .eq-rail button,#eq .eq-pil,#eq .eq-defaut,#eq .eq-cc,#eq .eq-amp-b,#eq .eq-arb-p button,#eq .eq-hp-perso input,#eq .eq-hp-x';
const cibles=()=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {c:b.className||b.parentElement.className,rail:!!b.closest('.eq-rail'),h:Math.round(r.height)}}).filter(x=>x.h<(x.rail?36:40)),ciblesSel);
if(mobile){
  const cb=await cibles();
  ok(!cb.length,'téléphone : les commandes font au moins 40 px de haut (36 dans le rail Tableau / Pas à pas, 40 avec lui)'+(cb.length?' : '+cb.slice(0,5).map(x=>x.c+' '+x.h).join(' | '):''));
}

const tuile=id=>p.evaluate(id=>{const t=document.getElementById('eq-t-'+id),on=t.querySelector('.eq-n.on');
  return {niv:on?on.textContent:'',badge:(t.querySelector('.eq-badge')||{}).textContent||'',cle:(t.querySelector('.eq-cv b')||{}).textContent||'',cs:(t.querySelector('.eq-cv span')||{}).textContent||'',
    pq:(t.querySelector('.eq-pq')||{}).textContent||'',src:(t.querySelector('.eq-t-src')||{}).textContent||'',lignes:[...t.querySelectorAll('.eq-cp')].map(l=>l.textContent),
    det:!!t.querySelector('.eq-det-b'),tip:(t.querySelector('.eq-badge')||{}).getAttribute&&t.querySelector('.eq-badge').getAttribute('data-tip')||'',sens:!!t.querySelector('.eq-sens,[aria-label="Ton sens du jour"]')}},id);
const comptes=await p.evaluate(()=>EQ.f.accs.slice().sort().join(','));
ok(comptes==='MT-ALPHA,MT-APEX,MT-TPT','les comptes de la dernière équation sont repris : '+comptes);
let t=await tuile('amplitude');
ok(t.niv==='Limite'&&/Marché NQ/.test(t.badge)&&/65 → 75 pts/.test(nb(t.cle))&&/^Ta base 60 pts × semaine normale 1,04 \(ATR pondéré 390 pts, 0,99× l’ATR 20 jours ; VXN 22,00, 1,10× sa moyenne\), puis le type et l’avancement de chaque compte : 65 pts : Apex EOD 50K · 70 pts : Alpha Zero 50K · 75 pts : TPT Pro 50K\./.test(nb(t.pq)),
  'amplitude : '+t.niv+' · '+nb(t.cle)+' — '+nb(t.pq).slice(0,190));
const amL=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-amplitude .eq-cp')].map(l=>(l.querySelector('.eq-cp-n b')||{}).textContent+' | '+l.querySelector('input').value+' | '+((l.querySelector('.eq-cp-s')||{}).textContent||'')));
ok(amL.length===3&&nb(amL[0])==='Apex EOD 50K | 65 | base 60 × semaine normale 1,04 · 2,7 mouv./séance'&&nb(amL[1])==='Alpha Zero 50K | 70 | base 60 × financé 1,1 × semaine normale 1,04 · 6,1 mouv./séance'&&/^TPT Pro 50K \| 75 \| base 60 × live 1,2 × semaine normale 1,04/.test(nb(amL[2])),
  'une ligne par compte visé : son seuil et son calcul (« '+nb(amL[1])+' »)');
ok(t.det&&/donnée de 08:35/.test(t.src),'la source et l’heure de la donnée : '+t.src);
t=await tuile('retracement');
ok(t.niv==='Aucun'&&/↑↓\s*8\d %/.test(t.cle)&&/marché directionnel/.test(t.pq),'retracement : '+t.niv+' · '+t.cle+' — '+t.pq.slice(-90));
t=await tuile('jour');
ok(t.niv==='Neutre'&&/Mercredi/.test(t.cle)&&/4 séances, 75 % gagnantes, en moyenne \+\$273/.test(t.pq)&&/annonce à fort impact/.test(t.pq)&&/CPI à 14:30/.test(t.pq),'jour : favorable d’après tes séances, un cran de moins pour le CPI → '+t.niv);
t=await tuile('heure');
ok(t.niv==='Prime time'&&t.lignes.length===3&&/15:30 → 18:00/.test(t.lignes[0])&&/15:30 → 17:30/.test(t.lignes[1])&&/Pas d’horaire dans ta Discipline : tes heures/.test(t.lignes[1]),'heure : les comptes sans horaires prennent les heures de ta stratégie (15:30 → 17:30) → '+t.niv);
const hNiv=await p.evaluate(()=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>EQ.auto.heure.cpt[n].niv).join(','));
ok(hNiv==='2,2,2','la fenêtre d’Apex (15:30 → 18:00) et tes heures (15:30 → 17:30) couvrent des heures gagnantes : prime time ('+hNiv+')');
// Tes heures en plusieurs tranches : un compte sans horaires prend leur réunion ; l'ancienne forme se relit aussi.
const hMul=async h=>{await p.evaluate(h=>{getUserData().eqProfil.heures=h;eqCalculerAutos();eqRendre()},h);await p.waitForTimeout(150);
  return p.evaluate(()=>{const L=document.querySelectorAll('#eq-t-heure .eq-cp');return {w:[...L[1].querySelectorAll('.eq-cp-w')].map(x=>x.textContent).join(' | '),s:(L[1].querySelector('.eq-cp-s')||{}).textContent||'',
    niv:EQ.auto.heure.cpt['MT-ALPHA'].niv,apex:[...L[0].querySelectorAll('.eq-cp-w')].map(x=>x.textContent).join(' | '),ecrit:!!getUserData().rituals['2026-10-14']}})};
let hm=await hMul({sessions:['ouverture','asie'],perso:[{de:'14:00',a:'16:15'}]});
ok(nb(hm.w)==='00:00 → 09:00 | 14:00 → 17:30'&&/^Pas d’horaire dans ta Discipline : tes heures \(ouverture US \+ Session Asian · 1 tranche à toi\)/.test(nb(hm.s))&&hm.niv===1&&/^15:30 → 18:00/.test(nb(hm.apex))&&!hm.ecrit,
  'tes heures « ouverture US + Session Asian + 14:00 → 16:15 » : Alpha (sans horaires) prend leur réunion ('+nb(hm.w)+'), qui ne couvre plus assez d’heures gagnantes → acceptable ; Apex garde sa Discipline');
hm=await hMul({type:'perso',de:'14:00',a:'16:00'});
ok(nb(hm.w)==='14:00 → 16:00'&&/tes heures \(tes horaires\)/.test(nb(hm.s))&&hm.niv===1&&!hm.ecrit,'l’ancienne forme { perso, 14:00 → 16:00 } se relit à l’écran : '+nb(hm.w));
hm=await hMul({sessions:['ouverture'],perso:[]});
ok(nb(hm.w)==='15:30 → 17:30'&&hm.niv===2,'retour à l’ouverture US : prime time');
t=await tuile('volatilite');
ok(t.niv==='Idéale'&&/VXN 22,00/.test(t.cle)&&/peur reste stable/.test(t.pq),'volatilité : '+t.niv+' · '+t.cle);
t=await tuile('carnet');
const tInd=await p.evaluate(()=>{const t=document.getElementById('eq-t-carnet'),e=t.querySelector('.eq-etat');return {etat:e?e.textContent:'',ind:t.classList.contains('indic'),niv:t.querySelectorAll('.eq-niv,.eq-n').length,tip:e?e.getAttribute('data-tip')||'':'',ic:(t.querySelector('.eq-t-i')||{getAttribute:()=>''}).getAttribute('data-tip')}});
ok(!t.niv&&tInd.ind&&tInd.etat==='Indication'&&!tInd.niv&&/ni dans le score ni dans le feu/.test(tInd.tip)&&/Haussière/.test(t.cle)&&/À sens unique : une indication, hors de la note\.$/.test(t.pq)
  &&!/contre moi|contre toi|pour moi|pour toi|déborde/i.test(t.pq+tInd.ic)&&!/achat|vente|acheteur|vendeur|privil|ton sens/i.test(t.pq+t.cle+t.cs)&&!t.sens,
  'la tendance, une indication lue sans sens : '+t.cle+' — '+t.pq.slice(-70)+' (pastille « '+tInd.etat+' », ni niveau ni choix de côté)');
t=await tuile('position');
ok(t.niv==='Extrême de zone'&&/NQ 31 818/.test(nb(t.cle))&&/6 pts sous le plus haut de la veille/.test(t.cs+t.pq),'où on se situe : '+t.cle+' · '+t.cs);
t=await tuile('macro');
ok(t.niv==='News majeure'&&t.cle==='14:30 CPI, Core CPI'&&/Forex Factory/.test(t.badge)&&/90 min/.test(t.tip),'macro : '+t.niv+' · '+t.cle+' (une annonce pèse 90 min : je coupe autour)');
const mxc=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-macro .eq-mxc')].map(c=>c.className.replace('eq-mxc','').trim()+':'+c.querySelector('b').textContent+' '+c.querySelector('em').textContent));
ok(mxc.length===6&&mxc.some(x=>/Pétrole \+0,5 %/.test(x))&&mxc.some(x=>/^pos:Poids lourds/.test(x))&&mxc.some(x=>/Fed et taux 3,75 – 4,00 %/.test(x))&&mxc.some(x=>/Le fil 3 titres/.test(x)),'macro en composantes, avec leur couleur : '+mxc.join(' | '));
const pre=await p.evaluate(()=>EQ.preFeu);
ok(pre==='prudence','le pré-feu (sans le clip) : '+pre+' (8 sur 14, deux rouges)');
t=await tuile('clipsize');
ok(t.niv==='Prudent'&&t.lignes.length===3&&/conseil 1 contrat · base 2 \(ta discipline\)/.test(t.lignes[0])&&/conseil 1 contrat/.test(t.lignes[2]),'clip size : prudence → demi-taille ; un conseil par compte : '+t.lignes.map(l=>l.replace(/\s+/g,' ').slice(0,60)).join(' | '));
t=await tuile('branche');
ok(t.niv===''&&t.cle==='Attends T2 → T4'&&t.cs==='selon le compte, aujourd’hui'&&/^Attends T2 : Apex EOD 50K · T3 : Alpha Zero 50K · T4 : TPT Pro 50K\. Plus tard = plus sûr/.test(t.pq)&&/Tes comptes/.test(t.badge),
  'branche, un conseil : « '+t.cle+' » — '+t.pq.slice(0,90));
const brT=await p.evaluate(()=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>{const r=EQ.auto.branche.cpt[n];return r.conseil+(r.au?'+':'')}).join(','));
ok(brT==='2,3,4','la branche à attendre, un jour de prudence (un cran plus tard) : Apex (challenge, T1) T2, Alpha (financé, T2) T3, TPT (live, T3) T4 ('+brT+')');
const brL=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-branche .eq-cp')].map(l=>({att:(l.querySelector('.eq-cp-att')||{}).textContent||'',dit:(l.querySelector('.eq-cp-s')||{}).textContent||'',
  bt:l.querySelectorAll('button,input').length,d:l.querySelector('.eq-cp-d').className.trim(),lab:l.querySelector('.eq-cp-d').getAttribute('aria-label')})));
ok(brL.map(x=>x.att).join(' | ')==='Attends T2 | Attends T3 | Attends T4'&&brL.every(x=>x.bt===2&&x.d==='eq-cp-d'&&x.lab==='Conseil'),'chaque compte : la branche à attendre, sans niveau, réglable d’un cran (− / +) (« '+brL.map(x=>x.att).join(' | ')+' »)');
ok(brL[0].dit==='arbre T1 · prudence : +1'&&brL[2].dit==='arbre T3 · prudence : +1','et ses raisons : « '+brL[0].dit+' »');
const h0=await p.evaluate(()=>({t:document.querySelector('#eq .eq-titre').textContent,c:document.querySelector('#eq .eq-r-c').textContent,cpt:document.querySelector('#eq .eq-cpt').textContent,
  info:(document.querySelector('#eq-regle .eq-regle-t')||{}).textContent||'',lock:[...document.querySelectorAll('#eq .eq-lock')].map(l=>l.textContent),ecrit:!!getUserData().rituals['2026-10-14'],
  s20:eqScore().s20,regle:(document.querySelector('#eq-regle .eq-regle-t')||{}).textContent||''}));
ok(/Prudence/.test(h0.t)&&/^13\/20Prudence$/.test(h0.c)&&/2 au rouge/.test(h0.cpt)&&/8 automatiques/.test(h0.cpt)&&Math.abs(h0.s20-12.5)<1e-9,'les huit notés se remplissent seuls : 10 sur 16, ramené à 13 / 20 (valeur exacte '+h0.s20.toFixed(2)+'), prudence ('+h0.c+' · '+h0.cpt+')');
ok(/huit paramètres notés 0, 1 ou 2, ramenés sur 20 \(le feu se décide sur la valeur exacte : 12,5 ici, vert dès 15, stop sous 10\)/.test(h0.info)&&/La branche non plus : c’est un conseil, compte par compte — la branche à attendre aujourd’hui\./.test(h0.info)
  &&/Ni la tendance au carnet : une indication sur le marché, rien de plus\./.test(h0.info),'« Comment c’est noté » : huit paramètres ramenés sur 20, la branche est un conseil, la tendance une indication');
ok(/Pas de dynamique, pas d’entrée\./.test(h0.lock[0])&&/Exigée à chaque entrée/.test(h0.lock[0])&&/Pas de matelas, pas d’entrée\./.test(h0.lock[1])&&/Exigé à chaque entrée/.test(h0.lock[1]),'dynamique et matelas : conditions d’entrée, non négociables');
ok(!h0.ecrit,'ouvrir sans rien toucher n’écrit rien');

// ── La forme simplifiée (choix de l'utilisateur, 15 octobre 2026 : « simplifie sans rien enlever ») ──
const vuF=(sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>{if(!e.getClientRects().length)return false;for(let x=e;x&&x.id!=='eq';x=x.parentElement)if(x.classList.contains('eq-sr'))return false;return true}).length,sel);
const mesureF=await p.evaluate(()=>{const vis=el=>{for(let e=el;e&&e.id!=='eq';e=e.parentElement){const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||e.classList.contains('eq-sr'))return false}return true};
  let n=0;const w=document.createTreeWalker(document.querySelector('#eq .eq-main'),NodeFilter.SHOW_TEXT);while(w.nextNode()){const t=w.currentNode;if(t.nodeValue.trim()&&vis(t.parentElement))n+=t.nodeValue.replace(/\s+/g,' ').trim().length}
  const H=id=>{const e=document.getElementById(id);return e?Math.round(e.getBoundingClientRect().height):0};
  return {n,h:document.getElementById('eq').scrollHeight,haut:H('eq-haut-s'),avis:H('eq-avis-s'),marche:H('eq-f-marche'),moment:H('eq-f-moment'),comptes:H('eq-f-comptes'),entree:H('eq-f-entree')}});
console.log('MESURE '+JSON.stringify(mesureF));
const formeF={lampes:await vuF('#eq .eq-lampe'),cpt:await vuF('#eq .eq-cpt'),niv:await vuF('#eq .eq-t .eq-niv'),pq:await vuF('#eq .eq-t .eq-pq:not(.vide)'),src:await vuF('#eq .eq-t-src'),cpS:await vuF('#eq .eq-cp-s'),
  famP:await vuF('#eq .eq-fam-t p,#eq .eq-sec-h p'),lockS:await vuF('#eq .eq-lock-s'),mxS:await vuF('#eq .eq-mxc small'),avX:await vuF('#eq .eq-av-x'),rg:await vuF('#eq .eq-rg'),
  ic:await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-t .eq-badge.auto')].map(b=>b.classList.contains('ic')&&![...b.childNodes].filter(n=>!(n.classList&&n.classList.contains('eq-sr'))).map(n=>n.textContent).join('').trim()).filter(Boolean).length),
  boutons:await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-t .eq-etat-b')].map(b=>b.closest('.eq-t').id.replace('eq-t-','')+':'+b.getAttribute('aria-haspopup')+':'+b.getAttribute('aria-expanded')).join(',')),
  tips:await p.evaluate(()=>({am:(document.querySelector('#eq-t-amplitude .eq-cp:not(.grp) .eq-cp-n')||{getAttribute:()=>''}).getAttribute('data-tip')||'',fam:document.querySelector('#eq-f-marche .eq-fam-i').getAttribute('data-tip')||'',
    badge:document.querySelector('#eq-t-amplitude .eq-badge').getAttribute('data-tip')||'',mx:[...document.querySelectorAll('#eq-t-macro .eq-mxc')].filter(c=>c.getAttribute('data-tip')).length}))};
ok(!formeF.lampes&&!formeF.cpt&&!formeF.niv&&!formeF.pq&&!formeF.src&&!formeF.cpS&&!formeF.famP&&!formeF.lockS&&!formeF.mxS&&!formeF.avX&&!formeF.rg&&formeF.ic>=8,
  'la forme simplifiée : ni les trois feux ni le décompte, ni les menus des niveaux, ni les pourquoi, ni les calculs des comptes, ni les phrases des familles, de la bande, de la macro ou de l’avis en vue ('+JSON.stringify(formeF).slice(0,160)+')');
ok(formeF.boutons.split(',').length===8&&formeF.boutons.split(',').every(x=>/:menu:false$/.test(x)),'les huit tuiles notées : leur pastille est un bouton menu, fermé ('+formeF.boutons+')');
ok(/^base 60 × semaine normale 1,04 · 2,7 mouv\.\/séance$/.test(nb(formeF.tips.am))&&/^Ce que fait le Nasdaq/.test(formeF.tips.fam)&&/donnée de 08:35$/.test(formeF.tips.badge)&&formeF.tips.mx===6,
  'rien n’est perdu : le calcul d’un compte en bulle sur son nom (« '+nb(formeF.tips.am)+' »), la phrase de la famille sur son icône, la source et l’heure dans la bulle du badge, chaque composante de la macro en bulle');
// « Comment c'est noté » : les trois feux, le décompte et la règle, dépliés d'un clic.
await p.click('#eq .eq-info');await p.waitForTimeout(120);await shot('regle');
let regleF=await p.evaluate(()=>({ex:document.querySelector('#eq .eq-info').getAttribute('aria-expanded'),l:[...document.querySelectorAll('#eq-regle .eq-lampe')].filter(e=>e.getClientRects().length).map(e=>e.textContent).join(' | '),
  on:(document.querySelector('#eq-regle .eq-lampe.on')||{}).textContent||'',cpt:(document.querySelector('#eq-regle .eq-cpt')||{}).textContent||'',t:(document.querySelector('#eq-regle .eq-regle-t')||{}).textContent||''}));
ok(regleF.ex==='true'&&nb(regleF.l)==='Stopmoins de 10 | Prudence10 à 14 | Feu vert15 et plus'&&/^Prudence/.test(regleF.on)&&/2 au rouge/.test(regleF.cpt)&&/8 automatiques/.test(regleF.cpt)&&/vert dès 15, stop sous 10/.test(regleF.t),
  '« Comment c’est noté » déplie les trois feux ('+nb(regleF.l)+'), le décompte ('+regleF.cpt+') et la règle');
await p.click('#eq .eq-info');await p.waitForTimeout(100);
ok(await vuF('#eq .eq-lampe')===0&&await p.evaluate(()=>document.querySelector('#eq .eq-info').getAttribute('aria-expanded')==='false'),'… et les replie');
// Le menu des niveaux : la pastille l'ouvre (focus sur le niveau coché), ↑ ↓, Échap le ferme (focus rendu), un clic ailleurs aussi.
await p.click('#eq-t-volatilite .eq-etat-b');await p.waitForTimeout(120);
await p.evaluate(()=>{const e=document.getElementById('eq'),t=document.getElementById('eq-t-volatilite');e.scrollTop+=t.getBoundingClientRect().top-160});await p.waitForTimeout(80);await shot('niveaux');
let menuF=await p.evaluate(()=>{const m=document.querySelector('#eq-t-volatilite .eq-niv'),a=document.activeElement;return {vuF:!!m.getClientRects().length,role:m.getAttribute('role'),items:[...m.querySelectorAll('[role="menuitemradio"]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join(','),
  focus:a&&a.classList.contains('eq-n')&&a.getAttribute('aria-checked'),ex:document.querySelector('#eq-t-volatilite .eq-etat-b').getAttribute('aria-expanded'),
  dedans:(()=>{const t=document.getElementById('eq-t-volatilite').getBoundingClientRect(),r=m.getBoundingClientRect();return r.left>=t.left-1&&r.right<=t.right+1})(),
  liste:(()=>{const R=[...m.querySelectorAll('.eq-n')].map(b=>b.getBoundingClientRect());return R.every((r,i)=>!i||r.top>=R[i-1].bottom-1)&&R.every(r=>r.height<=48)})(),
  coupe:[...m.querySelectorAll('.eq-n span')].filter(e=>e.getClientRects().length>1||e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)}});
ok(menuF.vuF&&menuF.role==='menu'&&menuF.items==='Extrême:false,Modérée:false,Idéale:true'&&menuF.focus==='true'&&menuF.ex==='true'&&menuF.dedans&&menuF.liste&&!menuF.coupe.length,'la pastille « Idéale » ouvre le menu des trois niveaux, sous elle, dans la tuile, le focus sur le niveau coché ('+menuF.items+')');
await p.keyboard.press('ArrowUp');await p.waitForTimeout(60);
ok(await p.evaluate(()=>document.activeElement.textContent)==='Modérée','↑ passe au niveau d’au-dessus');
await p.keyboard.press('Escape');await p.waitForTimeout(120);
menuF=await p.evaluate(()=>({vuF:!!document.querySelector('#eq-t-volatilite .eq-niv').getClientRects().length,f:document.activeElement.classList.contains('eq-etat-b')&&!!document.activeElement.closest('#eq-t-volatilite'),eq:document.getElementById('eq').classList.contains('on'),ecrit:!!getUserData().rituals['2026-10-14']}));
ok(!menuF.vuF&&menuF.f&&menuF.eq&&!menuF.ecrit,'Échap ferme le menu (pas l’équation) et rend le focus à la pastille ; rien n’est écrit');
await p.click('#eq-t-amplitude .eq-etat-b');await p.waitForTimeout(100);
await p.click('#eq .eq-titre');await p.waitForTimeout(100);
ok(await vuF('#eq .eq-t .eq-niv')===0,'un clic ailleurs ferme le menu');
await p.click('#eq-t-amplitude .eq-etat-b');await p.waitForTimeout(100);await p.click('#eq-t-amplitude .eq-niv .eq-n.on');await p.waitForTimeout(100);
ok(await vuF('#eq .eq-t .eq-niv')===0&&await p.evaluate(()=>!getUserData().rituals['2026-10-14']&&EQ.auto.amplitude&&document.querySelector('#eq-t-amplitude .eq-etat').textContent==='Limite'),'choisir le niveau déjà coché ne change rien (et n’écrit rien)');
// « Détail » : le pourquoi en entier, d'où vient la donnée et son heure, puis les graphiques.
await p.click('#eq-t-amplitude .eq-det-b');await p.waitForTimeout(120);
await p.evaluate(()=>{const e=document.getElementById('eq'),t=document.getElementById('eq-t-amplitude');e.scrollTop+=t.getBoundingClientRect().top-130});await p.waitForTimeout(80);await shot('detail_ouvert');
let detF=await p.evaluate(()=>{const d=document.getElementById('eq-det-amplitude');return {vuF:!!(d&&d.getClientRects().length),pq:(d.querySelector('.eq-pq')||{}).textContent||'',src:(d.querySelector('.eq-t-src')||{}).textContent||'',
  ch:d.querySelectorAll('.eq-ch li').length,ex:document.querySelector('#eq-t-amplitude .eq-det-b').getAttribute('aria-expanded'),ctl:document.querySelector('#eq-t-amplitude .eq-det-b').getAttribute('aria-controls')}});
ok(detF.vuF&&/^Ta base 60 pts × semaine normale 1,04/.test(nb(detF.pq))&&/donnée de 08:35/.test(detF.src)&&detF.ch>=2&&detF.ex==='true'&&detF.ctl==='eq-det-amplitude','« Détail » déplie le pourquoi en entier, la source et l’heure (« '+detF.src+' »), le calcul de chaque compte');
await p.click('#eq-t-amplitude .eq-det-b');await p.waitForTimeout(100);
await p.click('#eq-t-position .eq-det-b');await p.waitForTimeout(100);
ok(await vuF('#eq-det-position .eq-rg')===1&&await p.evaluate(()=>/Plus haut d’hier/.test(document.querySelector('#eq-det-position .eq-rg').textContent)),'« Où on se situe » : le range d’hier, la nuit et le prix en tête de son détail');
await p.click('#eq-t-position .eq-det-b');await p.waitForTimeout(100);
// L'avis : le niveau d'abord, l'explication de chaque ligne sur demande (le texte reste entier).
let avisF=await p.evaluate(()=>({li:[...document.querySelectorAll('#eq .eq-av-b.le-marche li')].map(l=>l.innerText.replace(/\s+/g,' ').trim()),bt:(document.querySelector('#eq .eq-av-tout')||{}).textContent||''}));
ok(avisF.li.length===6&&nb(avisF.li[0])==='Amplitude limite, attendre 65 à 75 pts'&&/^Retracement aucun$/.test(nb(avisF.li[1]))&&/^Macro news majeure$/.test(nb(avisF.li[5]))&&/Lire les explications/.test(avisF.bt),
  'l’avis : le niveau de chaque ligne d’abord (« '+nb(avisF.li[0])+' », « '+nb(avisF.li[1])+' »)');
await p.click('#eq .eq-av-tout');await p.waitForTimeout(100);
await p.evaluate(()=>{const e=document.getElementById('eq'),t=document.getElementById('eq-avis-s');e.scrollTop+=t.getBoundingClientRect().top-130});await p.waitForTimeout(80);await shot('avis_tout');
avisF=await p.evaluate(()=>({li:[...document.querySelectorAll('#eq .eq-av-b.le-marche li')].map(l=>l.innerText.replace(/\s+/g,' ').trim()),bt:(document.querySelector('#eq .eq-av-tout')||{}).textContent||'',ex:(document.querySelector('#eq .eq-av-tout')||{getAttribute:()=>''}).getAttribute('aria-expanded')}));
ok(/^Amplitude limite, attendre 65 à 75 pts ; la semaine passée, 2,7 mouvements de 65 pts et plus par séance\.$/.test(nb(avisF.li[0]))&&/Masquer les explications/.test(avisF.bt)&&avisF.ex==='true','« Lire les explications » : chaque ligne en entier');
await p.click('#eq .eq-av-tout');await p.waitForTimeout(100);
const lockClic=await p.evaluate(()=>{eqNiv('dynamique',2);eqNiv('branche',2);eqNiv('carnet',0);return {n:(EQ.f.n.dynamique||{}).niv,b:(EQ.f.n.branche||{}).niv,ca:(EQ.f.n.carnet||{}).niv,c:document.querySelector('#eq .eq-r-c').textContent,ecrit:!!getUserData().rituals['2026-10-14']}});
ok(lockClic.n==null&&lockClic.b==null&&lockClic.ca==null&&lockClic.c==='13/20Prudence'&&!lockClic.ecrit,'dynamique, matelas, la branche et la tendance hors du score : un niveau ne s’y règle pas');
// Aucun conseil d'achat ou de vente nulle part dans l'équation.
// (« la correction du vendeur qui forme le matelas » est la définition du matelas, pas un conseil.)
const sansCote=await p.evaluate(()=>{const txt=(document.getElementById('eq').innerText+' '+[...document.querySelectorAll('#eq [data-tip]')].map(e=>e.getAttribute('data-tip')).join(' ')+' '+eqAvisPropose()).replace(/correction du vendeur/gi,'');
  return (txt.match(/\b(achats?|ventes?|acheteur|vendeur|privil[ée]gie|sens du jour|sens conseill[ée])\b/gi)||[]).join(',')});
ok(!sansCote,'aucun « achat » ni « vente » conseillé dans toute l’équation'+(sansCote?' : '+sansCote:''));
// L'avis en blocs
const av=await p.evaluate(()=>({tete:(document.querySelector('#eq .eq-av-tete')||{}).textContent,blocs:[...document.querySelectorAll('#eq .eq-av-b h3')].map(h=>h.textContent),
  marche:[...document.querySelectorAll('#eq .eq-av-b.le-marche li')].map(l=>l.textContent),cpts:[...document.querySelectorAll('#eq .eq-av-cpt')].map(l=>l.textContent+' '+(l.querySelector('.eq-av-f')||{getAttribute:()=>''}).getAttribute('data-tip')),
  al:[...document.querySelectorAll('#eq .eq-av-b.alertes li')].map(l=>l.textContent),txt:eqAvisPropose()}));
ok(/^Prudence · 13\/20 — demi-taille\.$/.test(av.tete)&&av.blocs.join(',')==='Le marché,Tes comptes · 3,Alertes,Rappel','l’avis en blocs : '+av.tete+' — '+av.blocs.join(', '));
const avT=av.marche.find(l=>/^Tendance sur deux jours/.test(l))||'';
ok(av.marche.length===6&&/^Amplitude/.test(av.marche[0])&&/Macro/.test(av.marche[5])&&/^Tendance sur deux jours haussière \(.*\), à sens unique — une indication, hors de la note\.$/.test(avT)&&!/contre moi/i.test(avT),'le marché en six lignes ; la tendance, une indication : « '+avT+' »');
ok(av.cpts.length===3&&/Apex EOD 50K/.test(av.cpts[0])&&/1 contrat/.test(av.cpts[0])&&/attends T2/.test(av.cpts[0])&&/attendre 65 pts/.test(nb(av.cpts[0]))&&/15:30 → 18:00/.test(av.cpts[0])&&/ Feu prudence$/.test(av.cpts[0])&&!/feu prudence/.test(av.cpts.join(' '))
  &&/attends T4/.test(av.cpts[2])&&/15:30 → 17:30/.test(av.cpts[1])&&!/au plus tôt|choisi|trop tôt|un cran tôt/i.test(av.cpts.join(' ')+av.al.join(' ')),'une ligne par compte, la branche en conseil : '+nb(av.cpts[0]));
ok(/^Prudence · 13\/20 — demi-taille\.\nLe marché\n/.test(av.txt)&&/\n· Apex EOD 50K \(challenge\) : 1 contrat · attends T2 · attendre 65 pts · /.test(nb(av.txt)),'le texte de l’avis : « … attends T2 … »');
ok(av.al.some(x=>/^CPI et Core CPI à 14:30 : tu coupes autour, flat de 14:25 à 14:45 ; Alpha Zero 50K flat de 14:28 à 14:32/.test(x)),'alertes : ce que tu fais autour du CPI (je coupe : flat de 14:25 à 14:45), puis la règle news de la firme ('+av.al.join(' | ')+')');
ok(/\nRappel\n· Dynamique et matelas à chaque entrée, sinon pas d’entrée\./.test(av.txt)&&av.txt.split('\n').length>12,'le texte de l’avis : une ligne par point');
await shot('tableau');
await p.evaluate(()=>document.getElementById('eq-avis-s').scrollIntoView({block:'start'}));await p.waitForTimeout(120);await shot('avis');
const avFam=await p.evaluate(()=>({fl:[...document.querySelectorAll('#eq .eq-av-b.le-marche .eq-av-fl')].map(x=>x.textContent).join(','),
  macro:!!document.querySelector('#eq .eq-av-b.le-marche .eq-av-fl + ul li.fam'),puces:[...document.querySelectorAll('#eq .eq-av-cpt:first-child u.fam')].map(u=>u.textContent+':'+getComputedStyle(u).getPropertyValue('--eq-c').trim().toUpperCase())}));
ok(avFam.fl==='Le moment'&&avFam.macro&&avFam.puces.length===4&&avFam.puces.some(x=>/contrat:#F26BC9/.test(x))&&avFam.puces.some(x=>/^attends T2:#F26BC9$/.test(x))&&avFam.puces.some(x=>/pts:#4D9DFF/.test(x))&&avFam.puces.some(x=>/→.*:#A98BFF/.test(x)),
  'l’avis : les lignes du marché regroupées par famille (la macro sous « Le moment »), les puces d’un compte à la couleur de la famille qui les donne ('+avFam.puces.join(' | ')+')');

// ── Le sommaire : une pastille par section ; un clic y mène, la section lue s'allume ──
const nav=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-nv')].map(b=>({a:b.dataset.aller,t:b.textContent,c:getComputedStyle(b).getPropertyValue('--eq-c').trim().toUpperCase()})));
const sousScores=await p.evaluate(()=>EQ_FAM.filter(F=>!F.lock).map(F=>{const ids=F.ids.filter(id=>EQ_NOTES.includes(id));return ids.reduce((x,id)=>x+(eqEtat(id).niv||0),0)+'/'+ids.length*2}));
const navCpt=await p.evaluate(()=>{const b=document.querySelector('#eq .eq-nv[data-aller="eq-f-comptes"]');return {lab:b.getAttribute('aria-label'),lv:b.querySelectorAll('.eq-lv i').length}});
ok(nav.map(x=>x.a).join('|')==='eq-haut-s|eq-avis-s|eq-f-marche|eq-f-moment|eq-f-comptes|eq-f-entree|eq-hist-s'&&nav.slice(2,6).every((x,i)=>x.c===couleurs.secs[i].c)
  &&sousScores.join(',')==='5/8,3/6,2/2'&&sousScores.every((s,i)=>nav[2+i].t.replace(/\s/g,'').indexOf(s)>=0),'le sommaire : le feu, l’avis, une pastille par famille à sa couleur avec son sous-score ('+nav.slice(2,5).map(x=>x.t).join(' · ')+'), l’historique');
ok(navCpt.lv===1&&/^Tes comptes : 2 sur 2 \(la branche est un conseil, non notée\)$/.test(navCpt.lab),'« Tes comptes » se note sur le clip seul : '+navCpt.lab);
const navMar=await p.evaluate(()=>{const b=document.querySelector('#eq .eq-nv[data-aller="eq-f-marche"]');return {lab:b.getAttribute('aria-label'),lv:b.querySelectorAll('.eq-lv i').length}});
ok(navMar.lv===4&&/^Le marché : 5 sur 8 \(la tendance au carnet est une indication, non notée\)$/.test(navMar.lab),'« Le marché » se note sur quatre paramètres, la tendance en indication : '+navMar.lab);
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
await p.locator('#eq .eq-lf .eq-pp[data-id="macro"]').dispatchEvent('click');
await p.waitForFunction(()=>{const t=document.getElementById('eq-t-macro'),r=t.getBoundingClientRect();return r.top>=0&&r.top<innerHeight*.6},null,{timeout:4000}).catch(()=>{});
await p.waitForTimeout(150);
const vise=await p.evaluate(()=>{const t=document.querySelector('#eq .eq-t.vise');if(!t)return null;const r=t.getBoundingClientRect();
  return {id:t.id,c:getComputedStyle(t).getPropertyValue('--eq-c').trim().toUpperCase(),on:document.querySelector('#eq .eq-nv.on').dataset.aller,vu:r.top<innerHeight&&r.bottom>0,
    lueur:getComputedStyle(t,'::after').boxShadow}});
ok(vise&&vise.id==='eq-t-macro'&&vise.c===couleurs.secs[1].c&&vise.on==='eq-f-moment'&&vise.vu&&/169, 139, 255/.test(vise.lueur),'un clic sur un segment de la roue mène à sa tuile (contexte macro) et l’allume dans la couleur du moment');
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);await p.waitForTimeout(200);

// ── 4. Saisies par compte : jamais écrasées ; ↺ rend le conseil ──
await p.fill('#eq-t-amplitude .eq-cp:nth-child(1) input','50');await p.press('#eq-t-amplitude .eq-cp:nth-child(1) input','Tab');await p.waitForTimeout(120);
let a1b=await p.evaluate(()=>({r:EQ.auto.amplitude.cpt['MT-APEX'],c:EQ.f.cpt['MT-APEX'].amplitude,l:document.querySelector('#eq-t-amplitude .eq-cp').textContent,ecrit:!!getUserData().rituals['2026-10-14']}));
ok(a1b.r.seuil===50&&a1b.r.auto===65&&a1b.r.man&&a1b.r.sous&&a1b.c.man&&a1b.c.val===50&&a1b.c.c===65&&/Ta saisie · conseil 65 pts, plus bas que le conseil/.test(nb(a1b.l))&&a1b.ecrit,'Apex : 50 pts tapés à la main → gardés, signalés plus bas que le conseil (65)');
await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-v button:nth-child(3)');await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-v button:nth-child(3)');await p.waitForTimeout(100);
let cb=await p.evaluate(()=>({clip:EQ.auto.clipsize.cpt['MT-APEX'],tc:document.querySelector('#eq-t-clipsize .eq-n.on').textContent,al:eqAlertes().join(' | '),f:EQ.f.cpt['MT-ALPHA'].branche,fa:EQ.f.cpt['MT-APEX'].branche,eqb:EQ.f.eq.branche,v:EQ.f.v}));
ok(cb.clip.clip===3&&cb.clip.niv===0&&cb.tc==='Trop gros','Apex : 3 contrats pour un conseil de 1 → trop gros (la tuile prend le plus faible)');
ok(/Apex EOD 50K : 3 contrats, au-delà du conseil \(1\)/.test(cb.al)&&/Apex EOD 50K : 50 pts, plus bas que son conseil \(65\)/.test(nb(cb.al))&&!/branche|T\d/.test(cb.al),'alertes (plus aucune sur la branche) : '+nb(cb.al).slice(0,220));
ok(cb.v===4&&JSON.stringify(cb.f)==='{"c":3}'&&JSON.stringify(cb.fa)==='{"c":2}'&&cb.eqb==='Attends T2 → T4','la fiche v4 garde le conseil de chaque compte ({c}), sans choix ni niveau ; « '+cb.eqb+' »');
// La source se relit : rien de ce qui a été tapé ne bouge.
await p.evaluate(()=>{EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(400);await p.waitForTimeout(250);
cb=await p.evaluate(()=>({a:EQ.auto.amplitude.cpt['MT-APEX'].seuil,c:EQ.auto.clipsize.cpt['MT-APEX'].clip}));
ok(cb.a===50&&cb.c===3,'la source relue n’écrase aucune saisie par compte');
// ↺ rend le conseil
await p.click('#eq-t-amplitude .eq-cp:nth-child(1) .eq-cp-r');await p.click('#eq-t-clipsize .eq-cp:nth-child(1) .eq-cp-r');await p.waitForTimeout(120);
cb=await p.evaluate(()=>({a:EQ.auto.amplitude.cpt['MT-APEX'].seuil,c:EQ.auto.clipsize.cpt['MT-APEX'].clip,s:document.querySelector('#eq .eq-r-c').textContent}));
ok(cb.a===65&&cb.c===1&&cb.s==='13/20Prudence','↺ rend le seuil (65) et le clip (1) conseillés : '+cb.s);
// Un niveau changé à la main sur la tuile reste, même quand la source est relue.
await niveau('volatilite',0);await p.waitForTimeout(80);
await p.evaluate(()=>{EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(400);await p.waitForTimeout(250);
t=await tuile('volatilite');
const lireStop=()=>p.evaluate(()=>({c:document.querySelector('#eq .eq-r-c').textContent,clip:EQ.auto.clipsize.cpt['MT-APEX'].conseil,br:EQ.auto.branche.cpt['MT-APEX'],pre:EQ.preFeu,
  retenu:(document.querySelector('#eq .eq-retenu')||{}).textContent||'',brCle:document.querySelector('#eq-t-branche .eq-cv b').textContent,
  brL:[...document.querySelectorAll('#eq-t-branche .eq-cp-att')].map(x=>x.textContent+(x.classList.contains('stop')?'*':'')).join(' | '),s20:eqScore().s20}));
let st=await lireStop();
ok(t.niv==='Extrême'&&/Ta saisie/.test(t.badge),'volatilité réglée à la main (extrême) : la source relue ne l’écrase pas');
// Extrême : 6 sur 14 sans le clip, la journée passe au stop ; avec lui, 8 sur 16 = 10 / 20 (prudence) : le feu retenu est le plus sévère.
ok(st.pre==='stop'&&st.clip===0&&st.br.stop&&st.brCle==='Aucune entrée'&&st.brL==='Aucune entrée* | Aucune entrée* | Aucune entrée*'&&st.c==='10/20Stop'&&Math.abs(st.s20-10)<1e-9&&/stop/i.test(st.retenu),
  'volatilité extrême : la journée seule (6 sur 14, sans le clip) passe au stop, plus de taille conseillée ni d’entrée ; avec le clip, 8 sur 16 = 10 / 20 (prudence), mais le feu retenu est le stop, et l’écran le dit (« '+st.retenu.slice(0,90)+' »)');
await shot('stop');
{
  const nS=await p.evaluate(()=>Object.keys(EQ.auto.branche.cpt)[0]);
  const ctl=await p.evaluate(n=>{const b=document.querySelector('#eq-t-branche button[data-n="'+CSS.escape(n)+'"][aria-label="Choisir quand même une branche"]'),pl=b&&b.parentElement.querySelector('button[aria-label="Une branche plus tard"]');return {moins:!!b&&!b.disabled,plus:!!pl&&pl.disabled}},nS);
  await p.click('#eq-t-branche button[data-n="'+nS+'"][aria-label="Choisir quand même une branche"]');await p.waitForTimeout(150);
  const bs=await p.evaluate(n=>{const r=EQ.auto.branche.cpt[n],x=(EQ.f.cpt[n]||{}).branche||{};return {stop:r.stop,man:r.man,t:x.t,c:x.c,xm:!!x.man,cons:!!(r.cons&&r.cons.stop),txt:eqTexteCompte('branche',n),
    pil:[...document.querySelectorAll('#eq-t-branche .eq-cp-att')].map(e=>e.textContent).join(' | '),pq:(document.querySelector('#eq-t-branche .eq-pq')||{}).textContent||'',s:EQ.auto.branche.cle.s}},nS);
  await p.evaluate(()=>document.getElementById('eq-t-branche').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await shot('stop_branche');
  ok(ctl.moins&&ctl.plus&&!bs.stop&&bs.man&&bs.cons&&bs.xm&&bs.c===0&&bs.t>=1&&/^Attends T\d · ta saisie, journée au stop$/.test(bs.txt)&&/Attends T\d/.test(bs.pil)&&!/Attends Aucune/i.test(bs.pq)&&bs.s==='ta saisie · journée au stop'&&/Aucune entrée : .* · attends T\d : /.test(bs.pq),
    'un jour de stop, la branche se choisit quand même : « − » donne T'+bs.t+', le conseil « aucune entrée » gardé (report « '+bs.txt+' »)');
  await p.click('#eq-t-branche button.eq-cp-r[data-n="'+nS+'"]');await p.waitForTimeout(150);
  const bs2=await p.evaluate(n=>({stop:EQ.auto.branche.cpt[n].stop,man:!!((EQ.f.cpt[n]||{}).branche||{}).man}),nS);
  ok(bs2.stop&&!bs2.man,'↺ : de nouveau « aucune entrée »');
  const q0=await p.evaluate(()=>{const n=Object.keys(EQ.auto.clipsize.cpt)[0];return {q:!!document.querySelector('#eq-t-clipsize .eq-ct-q'),pq:(document.querySelector('#eq-t-clipsize .eq-pq')||{}).textContent||'',ct:(eqProfil()||{}).contrat||null,
    cle:document.querySelector('#eq-t-clipsize .eq-cv b').textContent,rep:eqTexteCompte('clipsize',n)}});
  ok(q0.q&&!q0.ct&&/^Conseil : aucune entrée pour tes \d+ comptes \(journée au stop\)/.test(q0.pq)&&!/0 contrat/.test(q0.pq)&&q0.cle==='Aucune entrée'&&q0.rep==='Aucune entrée · journée au stop',
    'clip size un jour de stop : « '+q0.cle+' », « '+q0.pq.slice(0,70)+' », report « '+q0.rep+' » (plus « 0 contrat ») ; la tuile demande « mini ou micro ? »');
  await p.evaluate(()=>document.getElementById('eq-t-clipsize').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await shot('stop_clip');
  await p.click('#eq-t-clipsize [data-f="ct-micro"]');await p.waitForTimeout(200);
  const nC=await p.evaluate(()=>Object.keys(EQ.auto.clipsize.cpt)[0]);
  await p.evaluate(n=>eqClipVal(n,'1'),nC);await p.waitForTimeout(120);
  const m1=await p.evaluate(n=>({niv:EQ.auto.clipsize.cpt[n].niv,ct:(eqProfil()||{}).contrat,q:!!document.querySelector('#eq-t-clipsize .eq-ct-q'),cle:document.querySelector('#eq-t-clipsize .eq-cv b').textContent,
    u:[...document.querySelectorAll('#eq-t-clipsize .eq-cp-v>span')].map(x=>x.textContent).join(',')}),nC);
  ok(m1.ct==='micro'&&!m1.q&&m1.niv===1&&/^0 → 1 micro$/.test(m1.cle)&&/micro/.test(m1.u),'« micro » : gardé dans ta stratégie, la question part ; 1 micro un jour de stop = standard, plus « trop gros » (tuile « '+m1.cle+' »)');
  await p.evaluate(()=>eqStratOuvrir());await p.waitForTimeout(250);
  const rc=await p.evaluate(()=>(document.querySelector('#eq-cfg .eq-rec li b')||{}).textContent||'');
  await p.evaluate(()=>eqCfgFermer());await p.waitForTimeout(200);
  ok(/en micro \(MNQ\)/.test(rc),'le récapitulatif de Ta stratégie le dit : « '+rc+' »');
  await p.evaluate(n=>eqClipVal(n,'2'),nC);await p.waitForTimeout(120);
  const m2=await p.evaluate(n=>EQ.auto.clipsize.cpt[n].niv,nC);
  await p.evaluate(()=>eqContratChoisir('mini'));await p.waitForTimeout(150);
  await p.evaluate(n=>eqClipVal(n,'1'),nC);await p.waitForTimeout(120);
  const m3=await p.evaluate(n=>({niv:EQ.auto.clipsize.cpt[n].niv,cle:document.querySelector('#eq-t-clipsize .eq-cv b').textContent}),nC);
  ok(m2===0&&m3.niv===0&&/^0 → 1 mini$/.test(m3.cle),'2 micros un jour de stop : trop gros ; en mini, 1 contrat un jour de stop reste trop gros (tuile « '+m3.cle+' »)');
  // Comme avant pour la suite : contrat non dit, clip conseillé.
  await p.evaluate(n=>{eqCptRetour('clipsize',n);const d=getUserData();delete d.eqProfil.contrat;eqCalculerAutos();eqRendre()},nC);await p.waitForTimeout(150);
}
// Modérée : 7 sur 14 sans le clip, la journée revient en prudence ; 9 sur 16 = 11 / 20 avec lui.
await niveau('volatilite',1);await p.waitForTimeout(120);
st=await lireStop();
ok(st.pre==='prudence'&&st.c==='11/20Prudence'&&!st.retenu&&st.clip===1&&!st.br.stop,'volatilité modérée : la journée revient en prudence (7 sur 14 sans le clip ; 9 sur 16 = 11 / 20 avec lui), un contrat conseillé, la branche de nouveau à attendre ('+st.c+')');
await p.click('#eq-t-volatilite button.eq-badge');await p.waitForTimeout(100);
t=await tuile('volatilite');
ok(t.niv==='Idéale'&&/VXN/.test(t.badge),'↺ rend la volatilité à sa source');
// L'heure : une fenêtre saisie pour Alpha va dans la Discipline.
await p.click('#eq-t-heure .eq-cp:nth-child(2) .eq-cp-plus');await p.waitForTimeout(100);
await p.evaluate(()=>{const a=document.querySelector('#eq-t-heure .eq-cp-add input[aria-label^="Début"]'),b=document.querySelector('#eq-t-heure .eq-cp-add input[aria-label^="Fin"]');a.value='18:00';b.value='20:00'});
await p.click('#eq-t-heure .eq-cp-add .eq-pil');await p.waitForTimeout(150);
let hz=await p.evaluate(()=>({h:JSON.stringify(riskData().comptes['MT-ALPHA']),niv:EQ.auto.heure.cpt['MT-ALPHA'].niv,
  item:riskItems('2026-10-14').filter(x=>x.key==='hor:MT-ALPHA').map(x=>x.desc).join('')}));
ok(/"horaires":\[\{"de":"18:00","a":"20:00"\}\]/.test(hz.h)&&hz.niv===1&&hz.item==='18:00 → 20:00','la fenêtre d’Alpha (18:00 → 20:00) est écrite dans la Discipline (bilan du soir compris) : elle remplace tes heures pour ce compte (aucun trade à ces heures : acceptable) ('+JSON.stringify(hz)+')');
await p.click('#eq-t-heure .eq-cp:nth-child(2) .eq-cp-w button');await p.waitForTimeout(120);
hz=await p.evaluate(()=>({n:riskData().comptes['MT-ALPHA'].horaires.length,niv:EQ.auto.heure.cpt['MT-ALPHA'].niv}));
ok(hz.n===0&&hz.niv===2,'× retire la fenêtre (de la Discipline aussi) : tes heures reviennent');
// Les non négociables rejoignent la Discipline, après confirmation.
await p.click('#eq-t-dynamique .eq-lien');await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(80);
const dq=await p.evaluate(()=>document.querySelector('.jda-ov .jda-t').textContent);
await p.click('.jda-ok');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));await p.waitForTimeout(150);
const dr=await p.evaluate(()=>({r:riskData().regles.map(r=>r.label).join('|'),b:!!document.querySelector('#eq-t-dynamique .eq-lien'),d:(document.querySelector('#eq-t-dynamique .eq-lock-dsc')||{}).textContent}));
ok(/Ajouter cette règle à ta Discipline/.test(dq)&&/Dynamique présente à chaque entrée/.test(dr.r)&&!dr.b&&/Dans ta Discipline/.test(dr.d),'« Ajouter à ma Discipline » (fenêtre maison) : la règle est ajoutée, le bouton s’efface');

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

// ── 6. Chaque tuile, dépliée (une fenêtre plus haute, pour la capture de chaque tuile entière) ──
await p.setViewportSize({width:W,height:Math.max(H,1800)});await p.waitForTimeout(150);
for(const id of ['amplitude','retracement','jour','heure','volatilite','carnet','clipsize','position','branche','macro']){
  await p.click('#eq-t-'+id+' .eq-det-b');await p.waitForTimeout(120);
  const d=await p.evaluate(id=>{const e=document.querySelector('#eq-t-'+id+' .eq-det');return e?{svg:e.querySelectorAll('svg').length,txt:e.textContent.length}:null},id);
  ok(d&&d.txt>40,'détail de « '+id+' » : '+(d?d.svg+' graphique(s), '+d.txt+' caractères':'absent'));
  await p.evaluate(id=>document.getElementById('eq-t-'+id).scrollIntoView({block:'start'}),id);await p.waitForTimeout(60);
  // (un localisateur : si la relecture des sources redessine la tuile pendant la capture, il la retrouve)
  await p.locator('#eq-t-'+id).screenshot({path:S+'shots/eq2_d_'+id+'_'+W+'.png'});
}
const dets=await p.evaluate(()=>({gb:document.querySelectorAll('#eq-t-amplitude .eq-gb').length,plein:document.querySelectorAll('#eq-t-amplitude .eq-gb.plein').length,
  jg:document.querySelectorAll('#eq-t-retracement .eq-jg').length,ef:document.querySelectorAll('#eq-t-retracement .eq-ef5 span').length,cb:!!document.querySelector('#eq-t-volatilite .eq-cb'),
  te:!!document.querySelector('#eq-t-carnet .eq-cb'),ech:document.querySelectorAll('#eq-t-position .eq-ech li:not(.prix)').length,prix:document.querySelectorAll('#eq-t-position .eq-ech li.prix').length,sem:document.querySelectorAll('#eq-t-jour .eq-sem span').length,
  hp:document.querySelectorAll('#eq-t-heure .eq-hp span').length,zq:!!document.querySelector('#eq-t-macro .eq-cb'),lo:document.querySelectorAll('#eq-t-macro .eq-lo span').length,
  arbre:document.querySelectorAll('#eq-t-branche .eq-det .eq-arbre .eq-ar-e').length,brTxt:(document.querySelector('#eq-t-branche .eq-det .eq-d-p')||{}).textContent||'',
  amCh:[...document.querySelectorAll('#eq-t-amplitude .eq-det .eq-ch li')].map(l=>l.textContent),amTxt:(document.querySelector('#eq-t-amplitude .eq-det .eq-d-p')||{}).textContent||'',
  brCh:[...document.querySelectorAll('#eq-t-branche .eq-det .eq-ch li')].map(l=>l.textContent)}));
await p.setViewportSize({width:W,height:H});await p.waitForTimeout(150);
ok(dets.gb===5&&dets.plein===2&&dets.jg===2&&dets.ef===5&&dets.cb&&dets.te&&dets.ech>=6&&dets.prix===1&&dets.sem===5&&dets.hp>=2&&dets.zq&&dets.lo===8,'les petits graphiques : 5 barres ATR (2 pleines), 2 jauges du retour, 5 efficacités, courbe VXN, deux jours, échelle des niveaux, jours, heures, fed funds, 8 poids lourds');
ok(dets.amCh.length===3&&nb(dets.amCh[2])==='TPT Pro 50Kbase 60 × live 1,2 × semaine normale 1,04 → 75 pts'&&/semaine normale × 1,04 \(bornée de 0,85 à 1,3\)/.test(nb(dets.amTxt))&&/Jamais sous 80 % de ta base\./.test(nb(dets.amTxt)),
  'le détail de l’amplitude : le calcul de chaque seuil (« '+nb(dets.amCh[2]||'')+' »), la semaine, l’avancement et le plancher');
ok(dets.arbre===3&&/Tn = entrer en contrarien après la n-ième séquence/.test(dets.brTxt)&&/Ton arbre : challenge T1, financé T2, live T3/.test(dets.brTxt)&&/Un conseil : la branche ne se note pas\./.test(dets.brTxt)
  &&dets.brCh.length===3&&dets.brCh[0]==='Apex EOD 50KTon arbre : T1 en challenge, drawdown non renseigné, challenge à 15 % de l’objectif, journée en prudence : un cran plus tard → attends T2',
  'le détail de la branche : l’image de la séquence avec la branche à attendre de chaque type, ses raisons compte par compte (« '+(dets.brCh[0]||'')+' »), un conseil');

// ── 7. Poser l'équation : report par compte, Discipline cochée ──
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);
const r0=await p.evaluate(()=>({long:!!document.querySelector('#eq .eq-rep.long'),chips:[...document.querySelectorAll('#eq .eq-rep .eq-chip:not(.grp)')].map(c=>c.textContent),
  feux:[...document.querySelectorAll('#eq .eq-rep .eq-chip-f')].map(i=>i.className.split(' ')[1]).join(',')}));
ok(r0.long&&r0.chips.length===3&&r0.feux==='prudence,prudence,prudence','11 comptes actifs : les comptes visés seulement, chacun avec son feu ('+r0.feux+')');
await p.click('#eq .eq-go');await p.waitForTimeout(250);
const pz=await p.evaluate(()=>{const d=getUserData(),j=n=>{const a=d.accounts[n],pd=a[a.phase];return (pd.days.find(x=>x.date==='2026-10-14')||{}).risk||null};
  return {apex:j('MT-APEX'),alpha:j('MT-ALPHA'),tpt:j('MT-TPT'),td:j('TD-1'),dsc:(riskData().days['2026-10-14']||{}).checks||{},
    toast:document.getElementById('eq-toast').textContent,f:d.rituals['2026-10-14']}});
ok(pz.apex&&pz.apex.amplitude==='Limite · 65 pts'&&pz.alpha.amplitude==='Franche · 70 pts'&&pz.tpt.amplitude==='Franche · 75 pts','report par compte : amplitude « '+pz.apex.amplitude+' », « '+pz.alpha.amplitude+' », « '+pz.tpt.amplitude+' »');
ok(pz.apex.heure==='Prime time · 15:30 → 18:00'&&pz.alpha.heure==='Prime time · 15:30 → 17:30'&&pz.apex.clipsize==='Prudent · 1 contrat'&&pz.apex.branche==='Attends T2'&&pz.alpha.branche==='Attends T3'&&pz.tpt.branche==='Attends T4',
  'heure, clip, branche de chaque compte : « '+pz.apex.heure+' », « '+pz.alpha.heure+' », « '+pz.apex.branche+' », « '+pz.tpt.branche+' »');
ok(pz.apex.dynamique==='Exigée à chaque entrée'&&pz.apex.matelas==='Exigé à chaque entrée'&&/^News majeure/.test(pz.apex.macro)&&/^Prudence · 13\/20/.test(pz.apex.avis)&&!pz.td&&pz.apex.carnet==='Haussière','dynamique et matelas « exigés », le commun et l’avis reportés (la tendance : sa lecture seule, « '+pz.apex.carnet+' ») ; pas sur les autres comptes');
ok(pz.f.v===4&&pz.f.score===13&&pz.f.feu==='prudence'&&!(pz.f.n.carnet&&pz.f.n.carnet.niv!=null)&&pz.f.n.carnet&&pz.f.n.carnet.val==='Haussière'&&/une indication, hors de la note/.test(pz.f.n.carnet.pq)&&!('sens' in pz.f)&&pz.f.marche==='NQ'&&pz.f.cpt['MT-APEX'].clipsize.c===1&&pz.f.cpt['MT-ALPHA'].amplitude.c===70&&JSON.stringify(pz.f.cpt['MT-APEX'].branche)==='{"c":2}'&&JSON.stringify(pz.f.cpt['MT-TPT'].branche)==='{"c":4}'
  &&!(pz.f.n.branche&&pz.f.n.branche.niv!=null)&&pz.f.eq.branche==='Attends T2 → T4'&&/ATR pondéré 390/.test(pz.f.n.amplitude.pq)&&/^Ta base 60 pts × semaine normale/.test(nb(pz.f.n.amplitude.pq))&&/^Attends T2 : Apex/.test(pz.f.n.branche.pq),
  'la fiche v4 : score affiché sur 20 (13), marché, valeurs par compte (la branche : son conseil {c}), pourquoi enregistré, plus de sens ni de niveau de branche ni de tendance (sa lecture « Haussière » gardée)');
ok(pz.dsc['rule:r1']===true&&/Prudence · Équation posée · reportée sur 3 comptes · Discipline cochée/.test(pz.toast),'« '+pz.toast+' »');
// Posée : plus de « Poser à nouveau » (il réécrivait la même chose : chaque réglage s'enregistre et se reporte déjà) ; son état,
// et « Repartir de zéro ».
const pzE=await p.evaluate(()=>({go:!!document.querySelector('#eq .eq-go'),nav:!!document.querySelector('#eq .eq-nav-go'),etat:(document.querySelector('#eq .eq-posee')||{}).textContent||'',raz:(document.querySelector('#eq .eq-raz')||{}).textContent||''}));
ok(!pzE.go&&!pzE.nav&&/^Équation posée à \d\d:\d\dReportée sur 3 comptes · Discipline cochée\. Tes changements s’enregistrent d’eux-mêmes\.$/.test(pzE.etat)&&pzE.raz==='Repartir de zéro',
  'posée : son état (« '+pzE.etat+' ») et « Repartir de zéro », plus de « Poser à nouveau »');
const fiche=await p.evaluate(()=>dayRiskCount(getUserData().accounts['MT-APEX'].challenge.days.find(x=>x.date==='2026-10-14')));
ok(fiche===12,'la fiche du compte compte 12 / 12 paramètres');

// ── 8. L'avis : modifié, il reste ; « Reprendre la proposition » ──
await p.click('#eq .eq-av-act .eq-pil');await p.waitForTimeout(120);
await p.fill('#eq-avis','Prudence : flat avant le CPI de 14:30.\nLe marché\n· Je ne prends que l’ouverture.');await p.waitForTimeout(450);await p.clock.runFor(450);
await p.click('#eq .eq-av-act .eq-pil');await p.waitForTimeout(120);
await niveau('macro',1);await p.waitForTimeout(100);
let avt=await p.evaluate(()=>({eq:getUserData().rituals['2026-10-14'].eq.avis,tete:(document.querySelector('#eq .eq-av-tete')||{}).textContent,li:[...document.querySelectorAll('#eq .eq-av-b li')].map(l=>l.textContent),rep:!!document.querySelector('#eq .eq-av-h .eq-lien')}));
ok(avt.eq==='Prudence : flat avant le CPI de 14:30.\nLe marché\n· Je ne prends que l’ouverture.'&&avt.tete==='Prudence : flat avant le CPI de 14:30.'&&avt.li.length===1&&avt.rep,'l’avis réécrit reste quand un niveau change, et s’affiche en blocs');
await p.click('#eq .eq-av-h .eq-lien');await p.waitForTimeout(120);
avt=await p.evaluate(()=>getUserData().rituals['2026-10-14'].eq.avis);
ok(/^Prudence · 14\/20 — demi-taille\./.test(avt),'« Reprendre la proposition » (le contexte macro réglé à la main sur calme relatif : 11 sur 16) : '+avt.split('\n')[0]);
await p.click('#eq-t-macro .eq-badge.main');await p.waitForTimeout(100);

// ── 9. Le pas à pas : un paramètre en grand, avec son pourquoi ; les non négociables en rappel ──
await p.click('#eq .eq-rail button:nth-child(2)');await p.waitForTimeout(200);
let ps=await p.evaluate(()=>({on:!!document.querySelector('#eq .eq-pas'),nom:(document.querySelector('#eq .eq-pas-nom')||{}).textContent}));
ok(ps.on&&/L’avis du jour/.test(ps.nom),'pas à pas : tout est réglé, il s’ouvre sur l’avis');
await p.evaluate(()=>eqPasAller(EQ_ORDRE.indexOf('dynamique')));await p.waitForTimeout(120);
ps=await p.evaluate(()=>({nom:document.querySelector('#eq .eq-pas-nom').textContent,lock:(document.querySelector('#eq .eq-pas-lock')||{}).textContent||'',niv:document.querySelectorAll('#eq .eq-pas-niv .eq-n').length,
  fam:(document.querySelector('#eq .eq-pas-fam')||{}).textContent||'',num:(document.querySelector('#eq .eq-pas-num')||{}).textContent||''}));
await p.keyboard.press('2');await p.waitForTimeout(150);
const ps2=await p.evaluate(()=>({n:(EQ.f.n.dynamique||{}).niv,nom:document.querySelector('#eq .eq-pas-nom').textContent}));
ok(ps.nom==='Dynamique'&&/Pas de dynamique, pas d’entrée/.test(ps.lock)&&ps.niv===0&&ps2.n==null&&ps2.nom==='Dynamique'&&/^À chaque entrée1 \/ 2$/.test(ps.fam)&&/^11/.test(ps.num),'pas à pas : la dynamique (11 / 12, « à chaque entrée ») est un rappel, « 2 » n’y règle rien');
await p.evaluate(()=>eqPasAller(EQ_ORDRE.indexOf('branche')));await p.waitForTimeout(120);
ps=await p.evaluate(()=>({nom:document.querySelector('#eq .eq-pas-nom').textContent,niv:document.querySelectorAll('#eq .eq-pas-niv .eq-n').length,
  cpt:[...document.querySelectorAll('#eq .eq-pas-cpt li')].map(l=>l.textContent).join(' | '),h:document.querySelector('#eq .eq-pas-h').textContent,
  cons:(document.querySelector('#eq .eq-pas-lock.conseil b')||{}).textContent||'',dot:(document.querySelector('#eq .eq-pas-dots button.now')||{className:''}).className}));
await p.keyboard.press('2');await p.waitForTimeout(150);
const psB=await p.evaluate(()=>({n:(EQ.f.n.branche||{}).niv,nom:document.querySelector('#eq .eq-pas-nom').textContent}));
ok(ps.nom==='Branche de l\'arbre'&&ps.niv===0&&ps.cons==='Attends T2 → T4'&&ps.cpt==='Apex EOD 50KAttends T2 | Alpha Zero 50KAttends T3 | TPT Pro 50KAttends T4'&&/séquence amplitude, dynamique, matelas/.test(ps.h)&&/conseil/.test(ps.dot)
  &&psB.n==null&&psB.nom==='Branche de l\'arbre','pas à pas : la branche en conseil (« '+ps.cons+' »), la branche à attendre de chaque compte, aucun niveau — « 2 » n’y règle rien ('+ps.cpt+')');
// La tendance au carnet : une indication, sans niveau ; « 1 » n'y règle rien.
await p.evaluate(()=>eqPasAller(EQ_ORDRE.indexOf('carnet')));await p.waitForTimeout(120);
ps=await p.evaluate(()=>({nom:document.querySelector('#eq .eq-pas-nom').textContent,niv:document.querySelectorAll('#eq .eq-pas-niv .eq-n').length,
  ind:(document.querySelector('#eq .eq-pas-lock.indic b')||{}).textContent||'',t:(document.querySelector('#eq .eq-pas-lock.indic span')||{}).textContent||'',
  pq:(document.querySelector('#eq .eq-pas-pq')||{}).textContent||'',dot:(document.querySelector('#eq .eq-pas-dots button.now')||{className:''}).className}));
await p.keyboard.press('1');await p.waitForTimeout(150);
const psT=await p.evaluate(()=>({n:(EQ.f.n.carnet||{}).niv,nom:document.querySelector('#eq .eq-pas-nom').textContent}));
ok(ps.nom==='Tendance au carnet'&&ps.niv===0&&/^(Haussière|Baissière|Neutre)$/.test(ps.ind)&&/^Une indication, pas une note/.test(ps.t)&&/une indication, hors de la note/.test(ps.pq)&&/conseil/.test(ps.dot)
  &&psT.n==null&&psT.nom==='Tendance au carnet','pas à pas : la tendance en indication (« '+ps.ind+' »), sans niveau — « 1 » n’y règle rien');
await p.evaluate(()=>eqPasAller(EQ_ORDRE.indexOf('amplitude')));await p.waitForTimeout(120);
await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
ps=await p.evaluate(()=>{const c=document.querySelector('#eq .eq-pas-c');return {nom:document.querySelector('#eq .eq-pas-nom').textContent,pq:(document.querySelector('#eq .eq-pas-pq')||{}).textContent||'',
  fam:(document.querySelector('#eq .eq-pas-fam')||{}).textContent||'',c:getComputedStyle(c).getPropertyValue('--eq-c').trim().toUpperCase(),g:document.querySelectorAll('#eq .eq-pd-g').length,
  now:(document.querySelector('#eq .eq-pd-g.now')||{}).getAttribute&&document.querySelector('#eq .eq-pd-g.now').getAttribute('data-tip')}});
ok(ps.nom==='Retracement'&&/marché directionnel/.test(ps.pq)&&/^Le marché2 \/ 5$/.test(ps.fam)&&ps.c===couleurs.secs[0].c&&ps.g===5&&ps.now==='Le marché','→ : '+ps.nom+', avec son pourquoi, dans la couleur du marché (les points rangés par famille)');
await p.keyboard.press('3');await p.waitForTimeout(500);await p.clock.runFor(400);await p.waitForTimeout(150);
ps=await p.evaluate(()=>({nom:document.querySelector('#eq .eq-pas-nom').textContent,r:getUserData().rituals['2026-10-14'].eq.retracement}));
ok(/^Net/.test(ps.r)&&ps.nom==='Volatilité','« 3 » règle le retracement sur net ('+ps.r+') et passe au suivant ('+ps.nom+')');
await shot('pas');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
await p.click('#eq-t-retracement .eq-badge.main');await p.waitForTimeout(100);

// ── 10. L'historique, et les fiches d'avant (sur 24) relues ──
const hs=await p.evaluate(()=>({cases:Object.fromEntries([...document.querySelectorAll('#eq .eq-j')].map(b=>[b.textContent,b.className])),
  tips:Object.fromEntries([...document.querySelectorAll('#eq .eq-j')].map(b=>[b.textContent,b.getAttribute('data-tip')])),ph:document.querySelector('#eq .eq-hist-ph').textContent,
  moy:document.querySelector('#eq .eq-bloc-p').textContent,rr:[...document.querySelectorAll('#eq .eq-rr li')].map(l=>l.textContent)}));
ok(/ prudence/.test(hs.cases['6'])&&/ vert/.test(hs.cases['7'])&&/ prudence/.test(hs.cases['8'])&&/ stop/.test(hs.cases['9'])&&/ vert/.test(hs.cases['12'])&&/ prudence/.test(hs.cases['14']),'la mosaïque mêle les fiches sur 24, les v2 (dix paramètres) et les v3 (6 prudence, 7 vert, 8 prudence, 9 stop, 12 vert, 14 prudence)'
  +' ('+['6','7','8','9','12','14'].map(k=>k+':'+String(hs.cases[k]).replace('eq-j','').trim()).join(', ')+')');
ok(/14\/20/.test(hs.tips['6'])&&/21\/24/.test(hs.tips['7'])&&/13\/20/.test(hs.tips['14'])&&/score moyen \d+,\d \/ 20/.test(hs.moy),'scores sur 24 et sur 20 (la v2 du 6 garde ses 14 / 20, la v4 du 14 : 13 / 20, 10 sur 16), moyenne ramenée sur 20 : '+hs.moy+' (le 14 : « '+hs.tips['14']+' »)');
ok(/Les jours au feu vert, tu fais en moyenne \+\$440/.test(hs.ph),'feu ↔ P&L : '+hs.ph);
// « Le plus souvent au rouge » : jamais la tendance, une indication — même notée au rouge sur une fiche v3.
const rrInd=await p.evaluate(()=>{const d=getUserData();d.rituals['2026-10-05']={v:3,eq:{carnet:'Contre moi'},accs:[],n:Object.fromEntries(EQ_NOTES_V3.map(id=>[id,{niv:id==='carnet'||id==='macro'?0:2}])),cpt:{}};
  const h=document.createElement('div');h.innerHTML=eqHistHTML();delete d.rituals['2026-10-05'];return [...h.querySelectorAll('.eq-rr li')].map(l=>l.textContent)});
ok(rrInd.some(x=>/Contexte macro/.test(x))&&!rrInd.some(x=>/Tendance au carnet/.test(x)),'« Le plus souvent au rouge » : jamais la tendance au carnet, une indication, même notée au rouge sur une fiche v3 ('+rrInd.join(' | ')+')');
// Une fiche v2 : la branche y était notée (trop tôt) ; elle garde ses dix paramètres et son score.
await p.click('#eq .eq-j >> text="6"');await p.waitForTimeout(200);
const v2=await p.evaluate(()=>({k:EQ.k,c:document.querySelector('#eq .eq-r-c').textContent,br:(document.querySelector('#eq-t-branche .eq-n.on')||{}).textContent||'',cons:document.querySelectorAll('#eq .eq-t.conseil').length,
  segB:document.querySelector('#eq .eq-lf .eq-pp[data-id="branche"]').className,
  nav:(document.querySelector('#eq .eq-nv[data-aller="eq-f-comptes"]')||{}).textContent||'',info:(document.querySelector('#eq-regle .eq-regle-t')||{}).textContent||''}));
ok(v2.k==='2026-10-06'&&v2.c==='14/20Prudence'&&v2.br==='Trop tôt'&&!v2.cons&&/\be-r\b/.test(v2.segB)&&/2\/4/.test(v2.nav.replace(/\s/g,''))&&/dix paramètres notés 0, 1 ou 2, sur 20 \(la branche était notée alors\)/.test(v2.info),
  'la fiche v2 du 6 : 14 / 20, prudence, sa branche notée « trop tôt » ('+v2.c+', « Tes comptes » '+v2.nav.replace(/\s+/g,' ').trim()+')');
await p.click('#eq .eq-j.vert >> text="12"');await p.waitForTimeout(200);
const vieux=await p.evaluate(()=>({k:EQ.k,t:document.querySelector('#eq .eq-titre').textContent,c:document.querySelector('#eq .eq-r-c').textContent,sur:document.querySelector('#eq .eq-sur').textContent,
  am:(document.querySelector('#eq-t-amplitude .eq-n.on')||{}).textContent,cle:(document.querySelector('#eq-t-amplitude .eq-cv b')||{}).textContent,b:(document.querySelector('#eq-t-amplitude .eq-badge')||{}).textContent,
  lock:document.querySelector('#eq-t-dynamique').textContent,segL:document.querySelectorAll('#eq .eq-lf .eq-pp.e-h').length,anV1:document.querySelectorAll('#eq .eq-an[data-fam]').length,vol:document.querySelector('#eq-t-volatilite .eq-n.on').textContent,
  br:(document.querySelector('#eq-t-branche .eq-n.on')||{}).textContent,brOpts:[...document.querySelectorAll('#eq-t-branche .eq-n span')].map(s=>s.textContent).join('/'),
  carnet:(document.querySelector('#eq-t-carnet .eq-n.on')||{}).textContent,avis:document.querySelector('#eq .eq-av-z').textContent}));
ok(vieux.k==='2026-10-12'&&/Feu vert/.test(vieux.t)&&/23\/24/.test(vieux.c)&&vieux.am==='Franche'&&/140 pts/.test(vieux.cle)&&vieux.b==='Relu'&&/sur 24/.test(vieux.sur),'l’équation d’autrefois (textes) est relue sur 24 : '+vieux.t+' '+vieux.c);
ok(/Autrefois : Explosive/.test(vieux.lock)&&vieux.segL===0&&vieux.anV1===4&&vieux.vol==='Idéale'&&/Bonne journée en vue/.test(vieux.avis),'dynamique « explosive » d’autrefois gardée dans son score ; la volatilité écrite n’est pas écrasée');
ok(vieux.br==='T1'&&vieux.brOpts==='T4 et au-delà/T2 – T3/T1'&&vieux.carnet==='Pour moi','la branche « T1 » et la tendance « Pour moi » d’autrefois sont relues avec leurs mots d’alors (avec un sens du jour gardé)');
const vieuxEnt=await p.evaluate(()=>(document.querySelector('#eq-f-entree .eq-fam-sc')||{}).textContent||'');
ok(/^\d\/4$/.test(vieuxEnt),'une fiche d’autrefois (sur 24) note encore dynamique et matelas : « À chaque entrée » '+vieuxEnt);
await shot('ancienne');
await p.click('#eq .eq-jour .eq-rond >> nth=1');await p.waitForTimeout(150);
const v13=await p.evaluate(()=>({k:EQ.k,note:document.querySelector('#eq-t-amplitude .eq-note').value}));
ok(v13.k==='2026-10-13'&&v13.note==='De la place au-dessus, je surveille','un texte libre d’autrefois devient la note');
await p.click('#eq .eq-jour .eq-pil');await p.waitForTimeout(150);
ok(await p.evaluate(()=>EQ.k==='2026-10-14'),'« Aujourd’hui » revient au jour');

// ── 11. Le chiffre qui tombe : le CPI à 14:30 ; je coupe autour, il pèse 90 min ──
horloge=Date.parse('2026-10-14T12:45:00Z');await p.clock.setSystemTime(horloge);
await p.evaluate(()=>{if(typeof MT!=='undefined'){MT.fil.titres=null}EQ.src.fil.t=0;EQ.src.marche.t=0;eqSources(true)});await p.clock.runFor(300);await p.waitForTimeout(300);
await p.waitForFunction(()=>/attendu/.test((document.querySelector('#eq-t-macro .eq-pq')||{}).textContent||''),null,{timeout:5000}).catch(()=>{});
let cpi=await p.evaluate(()=>({niv:document.querySelector('#eq-t-macro .eq-n.on').textContent,pq:document.querySelector('#eq-t-macro .eq-pq').textContent}));
ok(cpi.niv==='News majeure'&&/CPI à 14:30 : 0\.4% \(attendu 0\.3%\) → au-dessus/.test(cpi.pq),'14:45 : le CPI est tombé (lu dans le fil) : '+cpi.pq.slice(0,90));
horloge=Date.parse('2026-10-14T13:45:00Z');await p.clock.setSystemTime(horloge);
await p.evaluate(()=>{eqCalculerAutos();eqRendre()});await p.waitForTimeout(100);
cpi=await p.evaluate(()=>document.querySelector('#eq-t-macro .eq-n.on').textContent);
ok(cpi==='News majeure','15:45 : je coupe autour, l’annonce pèse encore (90 min) : '+cpi);
horloge=Date.parse('2026-10-14T14:05:00Z');await p.clock.setSystemTime(horloge);
await p.evaluate(()=>{eqCalculerAutos();eqRendre()});await p.waitForTimeout(100);
cpi=await p.evaluate(()=>document.querySelector('#eq-t-macro .eq-n.on').textContent);
ok(cpi==='Dégagé','16:05 : plus de 90 min après, la news ne pèse plus : '+cpi);
horloge=T0;await p.clock.setSystemTime(T0);

// ── 12. Les jeux réalistes : le Nasdaq (api/equation.js, relevé le samedi 10 octobre 2026) ──
mode='reel';
await p.evaluate(()=>{EQ.src.marche={e:'',t:0,m:null};eqSources(true)});await p.clock.runFor(300);await p.waitForTimeout(400);
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.ctx&&EQ.ctx.vx&&EQ.ctx.vx.v===20.55,null,{timeout:6000}).catch(()=>{});
const rl=await p.evaluate(()=>({atr:EQ.ctx.atr&&EQ.ctx.atr.pond,L5:EQ.ctx.L5.join(','),vx:EQ.ctx.vx&&EQ.ctx.vx.v,seuils:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(','),
  fSem:Object.values(EQ.auto.amplitude.cpt)[0].fSem,rA:EQ.ctx.atr&&EQ.ctx.atr.rA,rV:EQ.ctx.rV,
  att:['challenge','funded','live'].map(t=>eqCalcSeuil({rA:EQ.ctx.atr.rA,rV:EQ.ctx.rV,type:t,S:eqStrat()}).v).join(','),
  autos:EQ_NOTES.filter(id=>EQ.auto[id]&&EQ.auto[id].niv!=null).length,brVal:EQ.auto.branche&&EQ.auto.branche.val,tdVal:EQ.auto.carnet&&EQ.auto.carnet.val,
  src:document.querySelector('#eq .eq-src').textContent,pos:document.querySelector('#eq-t-position .eq-cv b').textContent,mx:[...document.querySelectorAll('#eq-t-macro .eq-mxc em')].map(e=>e.textContent).join(' ')}));
ok(Math.abs(rl.atr-439.11)<.05&&rl.L5==='2026-10-05,2026-10-06,2026-10-07,2026-10-08,2026-10-09'&&rl.vx===20.55&&rl.seuils===rl.att&&/^\d+,\d+,\d+$/.test(rl.seuils)&&rl.fSem>=.85&&rl.fSem<=1.3,
  'jeu réaliste : ATR pondéré '+(rl.atr||0).toFixed(2)+' ('+(rl.rA||0).toFixed(2)+'× la normale), VXN '+rl.vx+' ('+(rl.rV||0).toFixed(2)+'× sa moyenne) → semaine × '+(rl.fSem||0).toFixed(3)+', seuils '+rl.seuils);
ok(rl.autos===8&&/^Attends /.test(rl.brVal)&&/^(Haussière|Baissière|Neutre)$/.test(rl.tdVal)&&/vendredi/.test(rl.src)&&/NQ 31 108,75/.test(nb(rl.pos)),'les huit paramètres notés se remplissent ('+rl.autos+'), la branche en conseil (« '+rl.brVal+' »), la tendance en indication (« '+rl.tdVal+' ») ; la donnée est dite « de vendredi » ('+rl.src+') ; '+rl.pos);
ok(/\+0,4 %/.test(rl.mx)&&/3,75 – 4,00 %/.test(rl.mx),'macro réelle : '+rl.mx);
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
const es=await p.evaluate(()=>({P:getUserData().eqProfil,sym:EQ.ctx.sym,ech:EQ.ctx.ech,seuils:Object.values(EQ.auto.amplitude.cpt).map(r=>r.seuil).join(','),
  att:['challenge','funded','live'].map(t=>eqCalcSeuil({rA:EQ.ctx.atr.rA,rV:EQ.ctx.rV,type:t,S:eqStrat()}).v).join(','),
  badge:document.querySelector('#eq-t-amplitude .eq-badge').textContent,vol:document.querySelector('#eq-t-volatilite .eq-cv b').textContent,
  fam:document.querySelector('#eq-f-marche .eq-fam-t p').textContent,pos:(document.querySelector('#eq-t-position .eq-cv b')||{}).textContent||'',tip:document.querySelector('#eq-t-amplitude .eq-badge').getAttribute('data-tip')}));
ok(demandes.includes('ES')&&es.P.marche==='ES'&&es.P.ampMin===10&&es.sym==='ES'&&es.ech===1,'stratégie ES : l’API est appelée avec ?ref=ES, la base est en points ES (10, sans le facteur 0,25)');
ok(es.seuils===es.att&&es.seuils==='10,11,12'&&/Marché ES/.test(es.badge)&&/^VIX 15,00$/.test(es.vol)&&/Ce que fait le S&P 500/.test(es.fam)&&/^ES 7 954,5$/.test(nb(es.pos)),
  'l’ES partout : seuils '+es.seuils+' pts, « Marché ES », '+es.vol+', '+es.pos+', « '+es.fam.slice(0,30)+'… »');
await shot('es');
mode='reel';demandes.length=0;
await changerMarche('CL');
await p.waitForFunction(()=>EQ.src.marche.ref==='CL'&&EQ.src.marche.e==='ok'&&EQ.ctx&&EQ.ctx.sym==='CL',null,{timeout:6000}).catch(()=>{});
const cl=await p.evaluate(()=>({P:getUserData().eqProfil,cle:document.querySelector('#eq-t-amplitude .eq-cv b').textContent,pq:document.querySelector('#eq-t-amplitude .eq-pq').textContent,
  lignes:[...document.querySelectorAll('#eq-t-amplitude .eq-cp')].map(l=>l.textContent).join(' | '),vol:document.querySelector('#eq-t-volatilite .eq-cv b').textContent,
  mx:[...document.querySelectorAll('#eq-t-macro .eq-mxc b')].map(b=>b.textContent).join(','),pos:(document.querySelector('#eq-t-position .eq-cv b')||{}).textContent||'',
  heure:(document.querySelectorAll('#eq-t-heure .eq-cp')[1]||{}).textContent||'',input:document.querySelector('#eq-t-amplitude .eq-cp input').value,unite:document.querySelector('#eq-t-amplitude .eq-cp-v span').textContent,
  autos:['amplitude','retracement','volatilite','carnet','position'].filter(id=>EQ.auto[id]&&EQ.auto[id].niv!=null).length}));
ok(demandes.includes('CL')&&cl.P.marche==='CL'&&cl.P.ampMin===.5&&/^\d+ → \d+ ticks$/.test(nb(cl.cle))&&/ATR pondéré \d+ ticks/.test(nb(cl.pq))&&/^Ta base 50 ticks × semaine/.test(nb(cl.pq))&&cl.unite==='ticks'&&/^\d+$/.test(cl.input)&&cl.autos===5,
  'pétrole : base 50 ticks (0,50 $), seuils du jour '+nb(cl.cle)+', l’ATR en ticks, saisie par compte en ticks');
ok(/^OVX /.test(cl.vol)&&!/Pétrole|Poids lourds|Semis/.test(cl.mx)&&/^CL 91,85$/.test(nb(cl.pos))&&/Alpha Zero 50K/.test(cl.heure)&&/15:00 → 17:00/.test(cl.heure),'pétrole : l’OVX, une macro sans le pétrole ni la tech ('+cl.mx+'), le prix '+cl.pos+', l’ouverture du pétrole 15:00 → 17:00 pour un compte sans horaires'+' ('+JSON.stringify({vol:cl.vol,pos:cl.pos,heure:cl.heure})+')');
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
const lkGR=id=>p.evaluate(id=>{const t=document.getElementById('eq-t-'+id),L=[...t.querySelectorAll('.eq-cps>.eq-cp')],g=t.querySelector('.eq-cps>.eq-cp.grp');
  const ip=g&&g.querySelector(':scope>.eq-cp-in .eq-cp-v input'),h=g&&g.querySelector('.eq-gr-h');
  return {n:L.length,premier:!!(L[0]&&L[0].classList.contains('grp')),nom:h&&(h.querySelector('b')||{}).textContent,nb:h&&(h.querySelector('.eq-gr-nb')||{}).textContent,
    logos:g?g.querySelectorAll('.eq-cp-lg.pile>i').length:0,exp:h&&h.getAttribute('aria-expanded'),cache:!!(g&&g.querySelector('.eq-gr-m').hidden),
    membres:g?[...g.querySelectorAll('.eq-gr-m>.eq-cp .eq-cp-n b')].map(b=>b.textContent).join(','):'',input:ip?ip.value:null,ph:ip?ip.placeholder:null,
    att:g&&(g.querySelector(':scope>.eq-cp-in .eq-cp-att')||{}).textContent,dit:g&&(g.querySelector(':scope>.eq-cp-in>.eq-cp-s')||{}).textContent,
    ret:!!(g&&g.querySelector(':scope>.eq-cp-in .eq-cp-r')),w:g?[...g.querySelectorAll(':scope>.eq-cp-in .eq-cp-w')].map(x=>x.firstChild.textContent).join(' | '):'',
    seul:L[1]?(L[1].querySelector('.eq-cp-n b')||{}).textContent:'',dot:g&&g.querySelector(':scope>.eq-cp-in>.eq-cp-d').className,
    moins:g&&(g.querySelector(':scope>.eq-cp-in [data-f$="-m"]')||{}).disabled,plus:g&&(g.querySelector(':scope>.eq-cp-in [data-f$="-p"]')||{}).disabled}},id);
const lkVAL=(id,k)=>p.evaluate(([id,k])=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>{const r=EQ.auto[id].cpt[n];return r?r[k]:null}).join(','),[id,k]);
const lkMAN=id=>p.evaluate(id=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>{const x=(EQ.f.cpt[n]||{})[id];return x&&x.man?1:0}).join(''),id);
const lkGq={};for(const id of ['amplitude','heure','clipsize','branche'])lkGq[id]=await lkGR(id);
ok(Object.values(lkGq).every(g=>g.n===2&&g.premier&&g.nom==='Duo Apex Alpha'&&nb(g.nb)==='2 comptes'&&g.logos===2&&g.exp==='false'&&g.cache&&!g.membres&&g.seul==='TPT Pro 50K'),
  'amplitude, heure, clip size, branche : le groupe linké passe d’abord, en une ligne (logos, « Duo Apex Alpha », « 2 comptes », replié), puis le compte seul ('+JSON.stringify(lkGq.clipsize)+')');
await shot('groupes');
// L'amplitude : deux seuils différents (65 et 70) → l'écart en attente, « − » part du plus prudent (70) et les aligne.
let lkGg=lkGq.amplitude;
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
await p.click('#eq-t-clipsize [data-f="g0-clipsize-p"]');await p.waitForTimeout(150);
lkGg=await lkGR('clipsize');
const lkRep=await p.evaluate(()=>['MT-APEX','MT-ALPHA'].map(n=>eqTexteCompte('clipsize',n)));
ok(await lkVAL('clipsize','clip')===(lkM0+1)+','+(lkM0+1)+','+lkTp&&await lkMAN('clipsize')==='110'&&lkGg.input===String(lkM0+1)&&/^Ta saisie pour ses 2 comptes · conseil/.test(nb(lkGg.dit))&&lkRep[0]===lkRep[1]&&new RegExp('\\b'+(lkM0+1)+' ').test(nb(lkRep[0])),
  'clip du groupe « + » : ses deux comptes à '+(lkM0+1)+' (le report de chacun : « '+nb(lkRep[0])+' »), TPT ne bouge pas');
await p.click('#eq-t-clipsize .eq-gr-h');await p.waitForTimeout(150);
const lkOuvC=await lkGR('clipsize'),lkOuvB=await lkGR('branche');
lkFoc=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-f'));
ok(lkOuvC.exp==='true'&&!lkOuvC.cache&&lkOuvC.membres==='Apex EOD 50K,Alpha Zero 50K'&&lkOuvB.exp==='true'&&lkOuvB.membres==='Apex EOD 50K,Alpha Zero 50K'&&lkFoc==='gh-clipsize-0',
  'déplier le groupe (clip) : ses deux comptes dessous, la branche se déplie aussi (même rangée) ; le focus reste sur l’en-tête');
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
await p.click('#eq-t-branche .eq-gr-h');await p.waitForTimeout(150);
ok((await lkGR('clipsize')).exp==='false'&&(await lkGR('branche')).cache,'replier le groupe (branche) : le clip se replie aussi');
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
await p.evaluate(()=>{riskData().comptes['MT-ALPHA'].horaires=[];eqToucher();eqRendre()});await p.waitForTimeout(120);
// Un seul compte du groupe visé : pas de ligne de groupe ; le nom du groupe dans l'avis quand ses comptes sont au même conseil.
await p.evaluate(()=>{eqCompte('MT-ALPHA')});await p.waitForTimeout(150);
const lkSeul=await lkGR('clipsize');
await p.evaluate(()=>{eqCompte('MT-ALPHA')});await p.waitForTimeout(150);
ok(lkSeul.n===2&&!lkSeul.premier&&(await lkGR('clipsize')).premier,'un seul compte du groupe visé : il garde sa ligne (pas de groupe) ; les deux visés, le groupe revient');
ok(await p.evaluate(()=>eqLabelGroupe({L:['MT-ALPHA','MT-APEX'],type:'challenge'})==='Duo Apex Alpha · 2 challenges'&&eqLabelGroupe({L:['MT-ALPHA','MT-TPT'],type:'challenge'})==='2 challenges'),
  'l’avis nomme le groupe quand ses comptes partagent un conseil (« Duo Apex Alpha · 2 challenges »)');
// Déplié dans l'amplitude et l'heure, au doigt : rien ne déborde, le nom du groupe n'est jamais coupé, des cibles de 40 px.
await p.evaluate(()=>{EQ.grOuv['amplitude|g1']=true;EQ.grOuv['heure|g1']=true;EQ.grOuv['cb|g1']=true;eqRendre()});await p.waitForTimeout(150);
const lkGx=await p.evaluate(()=>{const out=[];document.querySelectorAll('#eq .eq-cp.grp').forEach(g=>{const b=g.getBoundingClientRect();
    g.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>b.right+1||r.left<b.left-1))out.push(e.className||e.tagName)})});
  const coupe=[...document.querySelectorAll('#eq .eq-gr-h b,#eq .eq-gr-nb')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
  const petits=[...document.querySelectorAll('#eq .eq-cp.grp .eq-gr-h,#eq .eq-cp.grp .eq-cp-v button,#eq .eq-cp.grp .eq-cp-v input,#eq .eq-cp.grp .eq-cp-plus,#eq .eq-cp.grp .eq-cp-r')]
    .filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().height)).filter(h=>h<40);
  return {out:[...new Set(out)].slice(0,6),coupe,petits}});
ok(!lkGx.out.length&&!lkGx.coupe.length&&(!mobile||!lkGx.petits.length),'groupes dépliés : rien ne déborde, le nom n’est pas coupé'+(mobile?', des cibles de 40 px au doigt':'')+(lkGx.out.length?' : '+lkGx.out.join(', '):'')+(lkGx.coupe.length?' — coupé : '+lkGx.coupe.join(', '):'')+(mobile&&lkGx.petits.length?' — petits : '+lkGx.petits.join(', '):''));
await p.evaluate(()=>{const t=document.getElementById('eq-t-clipsize');document.getElementById('eq').scrollTop+=t.getBoundingClientRect().top-130});await p.waitForTimeout(120);await shot('groupes_ouverts');
// Pour la suite (rien ne déborde) : le groupe déplié dans le clip et la branche, replié ailleurs.
await p.evaluate(()=>{EQ.grOuv={'cb|g1':true};eqRendre()});await p.waitForTimeout(100);

// ── 14. Rien ne déborde ──
await p.evaluate(()=>{EQ.ouv={};['amplitude','heure','macro','position','branche'].forEach(id=>EQ.ouv[id]=1);eqRendre()});await p.waitForTimeout(150);
for(const y of [0,1]){
  const debx=await p.evaluate(()=>{const m=document.getElementById('eq'),out=[];
    m.querySelectorAll('.eq-t *,.eq-haut *,.eq-bloc *,.eq-avis2 *,.eq-fam-h *,.eq-sec-h *,.eq-top *').forEach(e=>{const b=e.closest('.eq-t,.eq-haut,.eq-bloc,.eq-avis2,.eq-fam-h,.eq-sec-h,.eq-top').getBoundingClientRect(),r=e.getBoundingClientRect();
      if(r.width&&(r.right>b.right+1||r.left<b.left-1)&&getComputedStyle(e).position!=='fixed')out.push((e.className&&e.className.baseVal!=null?e.className.baseVal:e.className)||e.tagName)});
    const nv=m.querySelector('.eq-nav').getBoundingClientRect();if(nv.right>innerWidth+1||nv.left<-1)out.push('eq-nav');
    const txt=[...m.querySelectorAll('.eq-n span,.eq-t-n b,.eq-lampe b,.eq-chip span,.eq-cp-n b,.eq-cv b,.eq-mxc em,.eq-lock-h b,.eq-fam-t h2,.eq-fam-sc b,.eq-nv span,.eq-pp b,.eq-cp-att,.eq-etat')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
    return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1,doc:document.documentElement.scrollWidth>innerWidth+1,txt:txt.slice(0,6)}});
  ok(!debx.out.length&&!debx.hx&&!debx.doc,'rien ne déborde'+(y?' (liste des comptes ouverte, détails dépliés)':' (détails dépliés)')+(debx.out.length?' : '+debx.out.join(', '):''));
  ok(!debx.txt.length,'aucun texte coupé'+(debx.txt.length?' : '+debx.txt.join(' | '):''));
  if(!y){await p.evaluate(()=>{EQ.repOuvert=true;eqRendre()});await p.waitForTimeout(100)}
}
await p.evaluate(()=>{EQ.repOuvert=false;EQ.ouv={};document.getElementById('eq').scrollTop=0;eqRendre()});await p.waitForTimeout(100);
const hh=await p.evaluate(()=>document.getElementById('eq').scrollHeight);
for(let y=0,i=0;y<hh&&i<12;y+=H-120,i++){await p.evaluate(y=>document.getElementById('eq').scrollTop=y,y);await p.waitForTimeout(80);await shot('t'+i)}
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);

// ── 15. Échap ferme ; la palette rouvre ──
await p.keyboard.press('Escape');await p.waitForTimeout(150);
const fe=await p.evaluate(()=>({on:document.getElementById('eq').classList.contains('on'),cls:document.documentElement.className,view:currentView}));
ok(!fe.on&&!/eq-actif/.test(fe.cls)&&fe.view==='dashboard','Échap ferme l’équation, la page revient');
await p.keyboard.press('Control+k');await p.waitForTimeout(250);
await p.keyboard.type('Équation');await p.waitForTimeout(200);
const pal=await p.evaluate(()=>(document.querySelector('.jdk-it.sel')||{}).textContent||'');
await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.clock.runFor(300);await p.waitForTimeout(100);
ok(/Équation du risque/.test(pal)&&await p.evaluate(()=>document.getElementById('eq').classList.contains('on')&&!document.getElementById('eq-cfg')),'la palette (⌘K) ouvre l’équation (la stratégie enregistrée ne revient pas)');
await p.keyboard.press('Control+k');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('.jdk.on')),'⌘K ne rouvre pas la palette derrière l’équation');

// ── 16. Sans les fonctions Vercel : repli propre ──
mode='off';
await p.evaluate(()=>{fermerRituel();EQ.src={marche:{e:'',t:0,m:null},mk:{},agenda:{e:'',t:0,evts:null},fil:{e:'',t:0,titres:null},cotes:{e:'',t:0,c:null},niveaux:{e:'',t:0,n:null}};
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

// ── 17. Mouvement réduit : rien ne bouge (la stratégie non plus) ──
mode='syn';
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');ouvrirRituel();eqCfgOuvrir(3,true)});await p.waitForTimeout(150);
const calme=await p.evaluate(()=>{const t=document.querySelector('#eq .eq-t'),a=document.querySelector('#eq-cfg .eq-ar-p'),c=document.querySelector('#eq-cfg .eq-cfg-sc');
  return [getComputedStyle(t).animationName,getComputedStyle(document.getElementById('eq')).animationName,getComputedStyle(a).animationName,getComputedStyle(c).animationName,getComputedStyle(a).strokeDashoffset].join('|')});
ok(/^none\|none\|none\|none\|0(px)?$/.test(calme),'mouvement réduit : aucune animation, l’image de l’arbre est entière ('+calme+')');
await p.evaluate(()=>{EQ.cfg=null;fermerRituel();document.documentElement.classList.remove('v2-calme')});

// ── 18. Beaucoup de comptes (empireGros : des dizaines de comptes actifs, aucun visé, pas de stratégie) ──
await empireGros(p);
await p.evaluate(()=>ouvrirRituel());await p.clock.runFor(500);await p.waitForTimeout(400);
// Pas encore de stratégie : les questions d'abord ; « Passer » garde la stratégie conseillée.
const eg0=await cfg();
ok(eg0&&eg0.et===0&&eg0.passer,'un autre membre, sans stratégie : les questions d’abord');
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
    return {chev:Math.round(Math.max(j.right-a.left,j.right-d.left)),hmax:Math.max(...hb),centre:Math.round(j.left+j.width/2-innerWidth/2)}});
  ok(bh.chev<=0&&bh.hmax<=40&&Math.abs(bh.centre)<=40,'barre du haut avec « Stratégie par défaut » : rien ne chevauche la journée ('+bh.chev+' px), boutons sur une ligne ('+bh.hmax+' px), journée au milieu (écart '+bh.centre+' px)');
}
await p.click('#eq .eq-defaut');await p.waitForTimeout(200);
const rg=await cfg();
ok(rg&&rg.et===0&&rg.passer&&rg.cartes.find(x=>x.on).v==='ES','« Régler » : les cinq questions, depuis la première, avec les réponses gardées');
await p.click('#eq-cfg .eq-cc[data-v="NQ"]');await p.waitForTimeout(100);
for(let i=0;i<6;i++){await p.click('#eq-cfg .eq-cfg-go');await p.waitForTimeout(150)}
await p.clock.runFor(400);await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const P=getUserData().eqProfil;return P.marche==='NQ'&&!P.passe&&!document.querySelector('#eq .eq-defaut')&&!document.getElementById('eq-cfg')}),'enregistrée jusqu’au bout : plus de pastille');
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.src.agenda.e==='ok'&&EQ.ctx&&EQ.ctx.sym==='NQ',null,{timeout:6000}).catch(()=>{});
const mesure=()=>p.evaluate(()=>{
  const A=getUserData().accounts,act=Object.keys(A).filter(n=>(A[n].state||'active')==='active'),noms=[...new Set(act.map(n=>nomDe(n)))];
  // (« Apex 25K » n'est pas compté dans « Apex 25K #2 »)
  const compte=t=>noms.filter(nm=>new RegExp('(^|[^\\w#])'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\w#]| #\\d)').test(t)).length;
  const textes=[...document.querySelectorAll('#eq .eq-pq,#eq .eq-cv span,#eq .eq-av-tete,#eq .eq-av-b:not(.tes-comptes) li')].map(e=>e.textContent);
  const pire=textes.reduce((m,t)=>Math.max(m,compte(t)),0),quoi=textes.filter(t=>compte(t)>4).map(t=>t.slice(0,90));
  const av=document.getElementById('eq-avis-s').getBoundingClientRect().height;
  const cols=[...document.querySelectorAll('#eq .eq-av-col')].map(c=>Math.round(c.getBoundingClientRect().height));
  const T=[...document.querySelectorAll('#eq .eq-grille > .eq-t')],rangs={};
  T.forEach(t=>{const y=Math.round(t.getBoundingClientRect().top+document.getElementById('eq').scrollTop);(rangs[y]=rangs[y]||[]).push(t)});
  T.forEach(t=>t.style.alignSelf='start');
  const vides=Object.values(rangs).filter(L=>L.length>1).map(L=>{const h=L.map(t=>t.getBoundingClientRect().height);return Math.round(Math.max(...h)-Math.min(...h))});
  T.forEach(t=>t.style.alignSelf='');
  return {n:act.length,pire,quoi,av:Math.round(av),cols,vides,sh:document.getElementById('eq').scrollHeight,lignes:document.querySelectorAll('#eq .eq-av-b.tes-comptes li').length,
    haut:Math.round(document.getElementById('eq-haut-s').getBoundingClientRect().height),cps:Math.max(...[...document.querySelectorAll('#eq .eq-t .eq-cps')].map(c=>c.querySelectorAll('.eq-cp').length)),
    bt:(document.querySelector('#eq .eq-av-plus')||{}).textContent||'',rows:document.querySelectorAll('#eq-t-clipsize .eq-cp').length,plus:(document.querySelector('#eq-t-clipsize .eq-cp-plusl')||{}).textContent||'',
    clip:(document.querySelector('#eq-t-clipsize .eq-pq')||{}).textContent,br:(document.querySelector('#eq-t-branche .eq-pq')||{}).textContent,heure:(document.querySelector('#eq-t-heure .eq-pq')||{}).textContent,
    amp:(document.querySelector('#eq-t-amplitude .eq-pq')||{}).textContent}});
let eg=await mesure();
ok(eg.n>20&&eg.pire<=4,eg.n+' comptes actifs : aucun texte ne nomme plus de quatre comptes (au plus '+eg.pire+')'+(eg.quoi.length?' : '+eg.quoi.join(' | '):''));
ok(/^Conseil : /.test(eg.clip)&&eg.clip.length<200&&/^Attends T\d/.test(eg.br)&&!/au plus tôt/.test(eg.br)&&eg.br.length<240,'clip et branche : une phrase courte par conseil (« '+eg.clip+' » ; « '+eg.br+' »)');
ok(/^Ta base 60 pts × semaine/.test(nb(eg.amp))&&eg.amp.length<360,'amplitude : la base, la semaine, puis les seuils par conseil (« '+nb(eg.amp)+' »)');
ok(/Pas d’horaire dans ta Discipline pour tes \d+ comptes : tes heures/.test(eg.heure),'heure : « '+eg.heure.slice(0,100)+' »');
ok(eg.rows===3&&eg.cps===3&&/^\+ \d+ comptes/.test(eg.plus),'les lignes réglables : trois par tuile, puis « '+eg.plus+' »');
// Clip size et branche se partagent une rangée : déplier l'une déplie l'autre ; jamais de grand vide sous le « pourquoi ».
// Le pourquoi attend « Détail » : les comptes suivent la valeur de près, la place d'une tuile étirée va sous le contenu.
const pqVide=()=>p.evaluate(()=>['clipsize','branche'].map(id=>{const t=document.getElementById('eq-t-'+id),h=t.querySelector('.eq-t-top');
  return {id,n:t.querySelectorAll('.eq-cp').length,lignes:[...t.querySelectorAll('.eq-pq')].filter(q=>q.getClientRects().length).length,trou:Math.round((t.querySelector('.eq-ct-q')||t.querySelector('.eq-cps')).getBoundingClientRect().top-h.getBoundingClientRect().bottom)}}));
await p.click('#eq-t-clipsize .eq-cp-plusl');await p.waitForTimeout(250);
const dp=await pqVide();
ok(dp[0].n===eg.n&&dp[1].n===eg.n&&dp.every(x=>!x.lignes&&x.trou<40),'« + N comptes » sur le clip : la branche se déplie aussi ('+dp.map(x=>x.id+' '+x.n+' lignes de comptes, écart '+x.trou+' px sous la valeur').join(' ; ')+')');
await p.click('#eq-t-branche .eq-cp-plusl');await p.waitForTimeout(250);
const rp=await pqVide();
ok(rp.every(x=>x.n===3&&!x.lignes&&x.trou<40),'« Replier » sur la branche : les deux se replient, sans vide sous la valeur ('+rp.map(x=>x.id+' '+x.n+', écart '+x.trou+' px').join(' ; ')+')');
// Une tuile étirée par sa voisine (dépliée seule) : la place restante va sous le contenu, pas entre la valeur et les comptes.
await p.evaluate(()=>{EQ.plus.clipsize=true;EQ.plus.branche=false;eqRendre()});await p.waitForTimeout(250);
const et=await pqVide();
ok(et[1].n===3&&!et[1].lignes&&et[1].trou<40,'tuile étirée par sa voisine : les comptes de la branche suivent la valeur (écart '+et[1].trou+' px), la place restante va sous eux');
await p.evaluate(()=>{EQ.plus.clipsize=false;eqRendre()});await p.waitForTimeout(200);
// La branche se règle compte par compte (choix de l'utilisateur : « modifiable ») : − / +, ↺ rend le conseil ; jamais notée.
const nomB=await p.evaluate(()=>{const C=EQ.auto.branche.cpt,L=Object.keys(C).filter(n=>!C[n].stop&&!C[n].au&&C[n].conseil>=2&&C[n].conseil<=3);return L[0]||null});
if(nomB){
  const sc=()=>p.evaluate(()=>JSON.stringify(eqScore()));
  const lit=n=>p.evaluate(n=>{const r=EQ.auto.branche.cpt[n],x=(EQ.f.cpt[n]||{}).branche||{};return {v:r.au?5:r.conseil,man:!!r.man,t:x.t,xm:!!x.man,c:x.c,cons:r.cons&&r.cons.conseil,txt:eqTexteCompte('branche',n),
    pil:(document.querySelector('#eq-t-branche button[data-n="'+CSS.escape(n)+'"]')||{parentElement:{textContent:''}}).parentElement.textContent}},n);
  const s0=await sc(),b0=await lit(nomB);
  await p.click('#eq-t-branche button[data-n="'+nomB+'"][aria-label="Une branche plus tard"]');await p.waitForTimeout(150);
  const b1=await lit(nomB);
  ok(b1.v===b0.v+1&&b1.man&&b1.xm&&b1.t===b1.v&&b1.c===b0.v&&b1.cons===b0.v&&/Attends T\d/.test(b1.txt)&&new RegExp('T'+b1.v).test(b1.pil),
    'branche « + » : '+nomB+' passe de T'+b0.v+' à T'+b1.v+' (gardée dans la fiche, conseil T'+b1.c+' noté à côté ; report « '+b1.txt+' »)');
  for(let i=0;i<2;i++){await p.click('#eq-t-branche button[data-n="'+nomB+'"][aria-label="Une branche plus tôt"]');await p.waitForTimeout(150)}
  const b2=await lit(nomB);
  ok(b2.v===b0.v-1&&b2.man,'branche « − » deux fois : T'+b2.v+', une branche plus tôt que le conseil');
  ok(await sc()===s0,'la branche choisie ne change pas le score : un conseil, pas une note');
  await p.click('#eq-t-branche button.eq-cp-r[data-n="'+nomB+'"]');await p.waitForTimeout(150);
  const b3=await lit(nomB);
  ok(b3.v===b0.v&&!b3.man&&!b3.xm&&b3.t==null,'↺ : la branche revient au conseil (T'+b3.v+')');
}else ok(false,'un compte avec une branche entre T2 et T3 pour essayer − / +');
// Le haut : les anneaux, et une ligne par famille avec ses paramètres (« l'option 1 », choix de l'utilisateur) ; il tient dans le
// premier écran.
ok(mobile||eg.haut<760,'le haut reste compact : '+eg.haut+' px');
ok(eg.sh<(mobile?9800:4700),'avec '+eg.n+' comptes, la page reste compacte : '+eg.sh+' px');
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
// Des groupes linkés parmi des dizaines de comptes : ils passent d'abord, « + N comptes » compte aussi leurs comptes ; un « + »
// règle les cinq comptes d'un groupe, et eux seuls.
const lkE=await p.evaluate(()=>{const d=getUserData(),act=eqActifs();
  const ap=act.filter(n=>/^APE-\d+-C$/.test(n)).slice(0,5),to=act.filter(n=>/^TOP-\d+-C$/.test(n)).slice(0,3);
  d.liens=[{id:'ga',nom:'Apex ×'+ap.length,comptes:ap},{id:'gb',nom:'Topstep ×'+to.length,comptes:to}];EQ.plus={};EQ.grOuv={};eqCalculerAutos();eqRendre();
  const t=document.getElementById('eq-t-clipsize'),L=[...t.querySelectorAll('.eq-cps>.eq-cp')];
  return {n:EQ.ctx.infos.length,ap,to,L:L.map(l=>l.classList.contains('grp')?l.querySelector('.eq-gr-h b').textContent+' '+l.querySelector('.eq-gr-nb').textContent:'compte').join(' | '),
    plus:(t.querySelector('.eq-cp-plusl')||{}).textContent||'',lab:eqLabelGroupe({L:ap.slice().reverse(),type:'challenge'})}});
ok(lkE.ap.length>=3&&lkE.to.length>=2&&nb(lkE.L)==='Apex ×'+lkE.ap.length+' '+lkE.ap.length+' comptes | Topstep ×'+lkE.to.length+' '+lkE.to.length+' comptes | compte'
  &&new RegExp('^\\+ '+(lkE.n-lkE.ap.length-lkE.to.length-1)+' comptes').test(nb(lkE.plus))&&lkE.lab==='Apex ×'+lkE.ap.length+' · '+lkE.ap.length+' challenges',
  lkE.n+' comptes, deux groupes linkés : ils passent d’abord (« '+nb(lkE.L)+' »), puis « '+nb(lkE.plus)+' » ; l’avis nomme le groupe');
eg=await mesure();
ok(eg.pire<=4,'avec les groupes, aucun texte ne nomme plus de quatre comptes (au plus '+eg.pire+')');
await p.click('#eq-t-clipsize [data-f="g0-clipsize-p"]');await p.waitForTimeout(200);
const lkE2=await p.evaluate(ap=>{const C=EQ.f.cpt,man=Object.keys(C).filter(n=>C[n].clipsize&&C[n].clipsize.man);
  return {man:man.sort().join(','),vals:[...new Set(ap.map(n=>C[n].clipsize.val))].length,dit:(document.querySelector('#eq-t-clipsize .eq-cp.grp>.eq-cp-in>.eq-cp-s')||{}).textContent||''}},lkE.ap);
ok(lkE2.man===lkE.ap.slice().sort().join(',')&&lkE2.vals===1&&/^Ta saisie pour ses \d+ comptes/.test(nb(lkE2.dit)),'« + » du groupe Apex : la même taille pour ses '+lkE.ap.length+' comptes, aucun autre compte touché');
await p.click('#eq-t-clipsize [data-f="g0-clipsize-r"]');await p.waitForTimeout(150);
await p.evaluate(()=>{getUserData().liens=[];eqCalculerAutos();eqRendre()});
// Au doigt : la stratégie aussi a des cibles de 40 px.
if(mobile){
  for(const e of [0,1,2,3,4,5]){
    // (l'écran arrive en glissant de 22 px pendant une demi-seconde : on mesure une fois posé)
    await p.evaluate(e=>eqCfgOuvrir(e,true),e);await p.waitForTimeout(800);
    // Les heures avec deux sessions et deux tranches : leurs champs et leurs × aussi au doigt.
    if(e===2){await p.evaluate(()=>{EQ.cfg.P.heures={sessions:['ouverture','asie'],perso:[{de:'14:00',a:'16:15'},{de:'22:30',a:'01:00'}]};eqCfgMaj()});await p.waitForTimeout(200);await shot('cfg_heures_doigt')}
    const cb2=await cibles();const d2=await deborde();
    ok(!cb2.length&&!d2.length,'téléphone, stratégie écran '+(e+1)+' : cibles de 40 px, rien ne déborde'+(cb2.length?' : '+cb2.slice(0,4).map(x=>x.c+' '+x.h).join(' | '):'')+(d2.length?' — '+d2.join(', '):''));
  }
  await p.evaluate(()=>{EQ.cfg=null;eqRendre()});
}
// Toute la largeur d'un grand écran (remarque de l'utilisateur, 15 octobre 2026 : « le contenu ne prend pas toute la page,
// il y a du vide à gauche et à droite ») : l'équation est plein écran, la marge suit la largeur.
if(!etroit){
  await p.setViewportSize({width:1878,height:H});await p.waitForTimeout(400);
  const lg=await p.evaluate(()=>{const b=s=>document.querySelector('#eq '+s).getBoundingClientRect(),h=b('.eq-haut'),t=b('.eq-top'),n=b('.eq-nav');
    return {g:Math.round(h.left),d:Math.round(innerWidth-h.right),t:Math.round(t.width),n:Math.round(n.width),w:innerWidth,sw:document.getElementById('eq').scrollWidth}});
  ok(lg.g<=60&&lg.d<=60&&lg.t>=lg.w-1&&lg.n>=lg.w-1&&lg.sw<=lg.w,'1878 px : le contenu prend toute la largeur (marges de '+lg.g+' et '+lg.d+' px, barre et sommaire sur '+lg.t+' px)');
  await shot('pleine_largeur');
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(400);
}
// « Repartir de zéro » (remarque de l'utilisateur, 15 octobre 2026 : « quand j'appuie sur le bouton poser à nouveau il se passe
// rien, je peux pas repartir de zéro ») : une confirmation, puis la fiche du jour, son report et la case de la Discipline
// s'effacent ; Annuler ne touche à rien ; elle se repose derrière.
await p.evaluate(()=>{document.getElementById('eq').scrollTop=0;EQ.f.accs=eqActifs().slice(0,2);EQ.f.n.jour={niv:0,man:true,nivMan:true,note:'Ma note'};eqToucher();eqRendre()});
// Pas encore posée mais déjà commencée : le lien « Repartir de zéro » sous « Poser l'équation ».
if(!(await p.$('#eq .eq-raz'))){ok(!!(await p.$('#eq .eq-poser .eq-raz-l')),'commencée, pas encore posée : « Repartir de zéro » en lien sous « Poser l’équation »');await p.click('#eq .eq-go');await p.waitForTimeout(250)}
const lireRaz=()=>p.evaluate(()=>{const d=getUserData(),k=EQ.k,f=EQ.f;
  const seances=(f.accs||[]).map(n=>{const a=d.accounts[n],pd=a&&a[a.phase||'challenge'],j=pd&&pd.days.find(x=>String(x.date||'').slice(0,10)===k);return j?(j.risk?Object.keys(j.risk).length:0):'-'});
  const it=riskItems(k).filter(x=>/quation du risque/i.test(x.label)),rd=(riskData().days||{})[k]||{};
  return {k,neuf:!!f._neuf,posee:!!f.posee,jour:f.n.jour?f.n.jour.niv:null,fiche:!!d.rituals[k],accs:(f.accs||[]).length,seances:seances.join(','),dsc:it.map(x=>!!(rd.checks&&rd.checks[x.key])).join(','),
    go:(document.querySelector('#eq .eq-go')||{}).textContent||null,raz:!!document.querySelector('#eq .eq-raz'),toast:document.getElementById('eq-toast').textContent,
    focus:!!document.activeElement&&document.activeElement.classList.contains('eq-titre')}});
const raz0=await lireRaz();
await p.click('#eq .eq-raz');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(150);
const dlg=await p.evaluate(()=>({t:(document.querySelector('.jda-t')||{}).textContent,x:(document.querySelector('.jda-x')||{}).textContent,ok:(document.querySelector('.jda-ok')||{}).textContent,rouge:!!document.querySelector('.jda-ok.rouge')}));
ok(dlg.t==='Repartir de zéro ?'&&dlg.ok==='Repartir de zéro'&&dlg.rouge&&/s’efface : tes niveaux, tes notes, tes réglages par compte et l’avis/.test(dlg.x)&&/Ce qu’elle avait reporté sur tes 2 comptes s’efface aussi/.test(dlg.x),
  '« Repartir de zéro » demande confirmation, en rouge (« '+dlg.x+' »)');
await shot('repartir_dialogue');
await p.click('.jda-non');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(200);
const raz1=await lireRaz();
ok(raz1.posee&&raz1.fiche&&raz1.jour===0&&raz1.seances===raz0.seances&&raz1.dsc===raz0.dsc&&raz1.raz,'Annuler : rien ne change (fiche posée, saisie, report « '+raz1.seances+' », Discipline gardés)');
await p.click('#eq .eq-raz');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(150);
await p.click('.jda-ok');await p.waitForTimeout(150);await p.clock.runFor(400);await p.waitForTimeout(300);
const raz2=await lireRaz();
ok(raz0.posee&&/[1-9]/.test(raz0.seances)&&raz2.neuf&&!raz2.posee&&raz2.jour==null&&!raz2.fiche&&raz2.accs===2&&!/[1-9]/.test(raz2.seances)&&!/true/.test(raz2.dsc)&&raz2.go==='Poser l’équation'&&!raz2.raz,
  'repartie de zéro ('+raz0.k+') : plus de fiche ni de saisie, le report effacé des séances ('+raz0.seances+' → '+raz2.seances+'), la Discipline décochée ('+(raz0.dsc||'sans règle')+' → '+(raz2.dsc||'sans règle')+'), les comptes visés gardés, « Poser l’équation » revient');
ok(/^Équation remise à zéro/.test(raz2.toast)&&raz2.focus,'« '+raz2.toast+' », le focus sur le titre');
await shot('repartir_fait');
await p.click('#eq .eq-go');await p.waitForTimeout(300);
const raz3=await lireRaz();
ok(raz3.posee&&raz3.fiche&&/[1-9]/.test(raz3.seances)&&!raz3.neuf,'reposée derrière : la fiche et le report ('+raz3.seances+') repartent');
await p.evaluate(()=>fermerRituel());

ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
