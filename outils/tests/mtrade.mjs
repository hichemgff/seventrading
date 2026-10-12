// Le Mode Trading : bouton du bandeau, salle plein écran, une couleur par bloc (contour, liseré,
// icône, ombre de dépôt, pastilles des masqués), briefing en lignes qui mènent aux blocs, chrono
// des news (proche, imminent, le chiffre qui tombe), règle news des firmes, comptes en séance,
// discipline cochée, fil, niveaux, mouvement attendu, poids lourds, Personnaliser, formats
// Mur / Colonne, cibles tactiles, mouvement réduit, Échap.
// L'assistant (assistant.js) : le compte à rebours plein écran 30 s avant l'annonce (assombrissement,
// chrono géant, règles des firmes, ta stratégie, « C'est tombé », le chiffre en grand, la salle qui
// revient), les titres rouges en grand et leur file (jamais par-dessus le compte à rebours ni la
// pause, jamais un titre déjà là à l'ouverture), les bulles (annonce à 5 min, zone news, flat 15 / 5 /
// 1 min, jalons, cassures de niveaux) et le journal du jour, la pause anti-revanche, la lumière du
// moment, le plan du jour tiré de l'équation, Essayer, les réglages, la fermeture à la main.
//   node mtrade.mjs [1440 900]      (et 390 844 pour mobile)
// Les fonctions Vercel (api/fil, api/agenda, api/marche) sont simulées et répondent selon `maintenant` ;
// l'heure vient de l'horloge de Playwright (p.clock : install, puis pauseAt / runFor pour l'avancer pas à
// pas — elle mène aussi les animations CSS). Départ : mercredi 14 octobre 2026, 14:26 à Paris, quatre
// minutes avant un CPI.
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8471,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};

// ── L'heure figée et les données simulées ──
const T0=Date.parse('2026-10-14T12:26:00Z');           // 14:26 à Paris, 08:26 à New York
let maintenant=T0;
const cpi=Date.parse('2026-10-14T12:30:00Z');
const evt=(titre,iso,impact,prevu='',prec='')=>({id:'t'+iso+titre,titre,pays:'USD',ts:Date.parse(iso),impact,prevu,prec});
const agenda={t:T0,evts:[
  evt('ISM Services PMI','2026-10-12T14:00:00Z','Medium','55.1','55.4'),
  evt('CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.4%'),
  evt('Core CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.3%'),
  evt('CPI y/y','2026-10-14T12:30:00Z','High','2.9%','2.9%'),
  evt('Crude Oil Inventories','2026-10-14T14:30:00Z','Medium','-1.2M','2.1M'),
  evt('FOMC Member Waller Speaks','2026-10-14T17:00:00Z','Medium'),
  evt('Unemployment Claims','2026-10-15T12:30:00Z','Medium','205K','200K'),
  evt('PPI m/m','2026-10-15T12:30:00Z','High','0.2%','0.1%'),
  evt('Retail Sales m/m','2026-10-16T12:30:00Z','High','0.4%','0.6%'),
  {id:'eur',titre:'ECB President Speaks',pays:'EUR',ts:Date.parse('2026-10-14T09:00:00Z'),impact:'High',prevu:'',prec:''}
]};
const titres=[
  [T0-3*3600e3,'Nvidia shares rise 2% in premarket after new AI chip orders'],
  [T0-2*3600e3,'China PBOC sets yuan midpoint at 6.6973 per dollar'],
  [T0-50*60e3,'Fed\'s Waller: rate cuts still appropriate if inflation keeps cooling'],
  [T0-20*60e3,'Oil steadies as OPEC+ weighs output plans'],
  [T0-8*60e3,'Trump says new tariffs on chips are coming soon'],
  [T0-2*60e3,'European stocks open flat ahead of US CPI'],
  [cpi+4000,'US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%)'],
  [cpi+5000,'US Core CPI MoM Actual 0.3% (Forecast 0.3%, Previous 0.3%)'],
  [cpi+6000,'US CPI YoY Actual 2.8% (Forecast 2.9%, Previous 2.9%)'],
  [cpi+40000,'Nasdaq futures drop 0.6% after hotter CPI']
];
// Chaque titre garde son identifiant (comme les guid de FinancialJuice), même ajouté plus tard au tableau.
// Les titres rouges chez FinancialJuice arrivent avec r:1 (api/fil lit leur niveau) : seuls ceux-là sont « importants ».
const ROUGES=/Waller|Trump says new tariffs|Nasdaq futures drop|White House says|Fed Chair Powell/;
const fil=()=>({t:maintenant,rg:true,titres:titres.map(([d,t],i)=>Object.assign({id:'f'+i,t,d,l:'https://www.financialjuice.com/News/'+i},ROUGES.test(t)?{r:1}:{})).filter(x=>x.d<=maintenant)
  .sort((a,b)=>b.d-a.d)});
const sp=(a,b,n=24)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)+Math.sin(i)*(b-a)*.15).toFixed(2));
const cote=(p,pc)=>({p,pc,pct:(p-pc)/pc*100,s:sp(pc,p)});
const cotes={t:T0,cotes:{NQ:cote(31000,30976),ES:cote(7828.5,7817.25),YM:cote(47120,47010),RTY:cote(2611.4,2598.2),VIX:cote(16.2,16.9),VXN:cote(21.98,21),
  DXY:cote(98.42,98.6),US10Y:cote(5.231,5.277),GC:cote(4102.5,4088),CL:cote(61.2,62.05),BTC:cote(81704,80950),
  NVDA:cote(236.1,231.4),AAPL:cote(251.3,252.8),MSFT:cote(531.2,528.4),AMZN:cote(229.9,226.1),META:cote(745.2,739.9),GOOGL:cote(244.7,246.2),AVGO:cote(352.4,341.7),TSLA:cote(446.8,452.3)}};
const niveaux={t:T0,niveaux:{
  NQ:{jour:'2026-10-14',prix:31000,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-13',h:31369.75,b:30792,o:31234,c:30976},nuit:{h:31072.5,b:30953},ouverture:null,seance:null,ib:null},
  ES:{jour:'2026-10-14',prix:7828.5,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-13',h:7850,b:7783,o:7827.25,c:7817.25},nuit:{h:7830.5,b:7817},ouverture:null,seance:null,ib:null}}};
const resultats={t:T0,resultats:[{sym:'NVDA',date:'2026-10-15',quand:'apres'},{sym:'TSLA',date:'2026-10-21',quand:'apres'}]};
await p.route(/\/api\/(fil|agenda|marche)/,r=>{
  const u=new URL(r.request().url()),q=u.searchParams.get('q');
  const body=/\/api\/fil/.test(u.pathname)?fil():/\/api\/agenda/.test(u.pathname)?agenda:q==='niveaux'?niveaux:q==='resultats'?resultats:cotes;
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
});
await p.route(/tradingview/,r=>r.abort());

await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
// Des comptes reliés au comparateur et des règles de Discipline
await p.evaluate(()=>{
  const d=getUserData(),j=(n,pl)=>({pl,date:'2026-10-0'+n,notes:'',validated:true,status:'',sessions:[],score:3});
  d.accounts['MT-ALPHA']={propFirm:'Alpha Futures',displayName:'Alpha Zero 50K',size:50000,phase:'funded',state:'active',ddType:'eod',drawdown:2000,dailyLoss:1000,clipSize:3,
    cpf:{f:'alpha',p:'zero',t:50000,type:'fin'},challenge:{target:3000,days:[]},funded:{target:250,days:[j(5,420),j(6,-180),j(7,310)]},createdAt:'2026-09-20T09:00:00Z'};
  d.accounts['MT-APEX']={propFirm:'Apex Trader Funding',displayName:'Apex EOD 50K',size:50000,phase:'challenge',state:'active',ddType:'eod',drawdown:2000,dailyLoss:1000,clipSize:6,
    cpf:{f:'apex',p:'eod',t:50000,type:'eval'},challenge:{target:3000,days:[j(6,640),j(7,-1350)]},funded:{target:250,days:[]},createdAt:'2026-10-01T09:00:00Z'};
  d.accounts['MT-TPT']={propFirm:'Take Profit Trader',displayName:'TPT Pro 50K',size:50000,phase:'funded',live:true,state:'active',ddType:'eod',drawdown:2000,clipSize:6,
    cpf:{f:'tpt',p:'pro',t:50000,type:'fin'},challenge:{target:3000,days:[]},funded:{target:250,days:[j(8,250)]},createdAt:'2026-09-01T09:00:00Z'};
  const R=riskData();
  R.regles=[{id:'r1',label:'Équation du risque remplie',desc:'Risque par trade et stop du jour écrits avant la séance.',accounts:[],jours:[]},
    {id:'r2',label:'Pas de revenge trading',desc:'Après une perte, je respire avant le trade suivant.',accounts:[],jours:[]},
    {id:'r3',label:'Trader uniquement de 15:30 à 17:30',desc:'',accounts:[],jours:[]},
    {id:'r4',label:'Pas de trade 2 minutes autour des news',desc:'',accounts:['MT-ALPHA'],jours:[]},
    {id:'r5',label:'Règle du week-end',desc:'',accounts:[],jours:[6,0]}];
  R.comptes['MT-APEX']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  // Ta stratégie de l'équation : « je coupe autour » des annonces fortes.
  d.eqProfil={v:1,marche:'NQ',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'coupe'};
  localStorage.removeItem('jd-mt');
  localStorage.setItem('jd-mt',JSON.stringify({comptes:['MT-ALPHA','MT-APEX','MT-TPT']}));
});
await p.clock.install({time:T0});
// Rien ne doit gêner un clic : les bulles et les titres en grand se rangent (le journal les garde).
const calmer=async()=>{await p.evaluate(()=>{MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true)});await p.clock.runFor(900)};
const cine=()=>p.evaluate(()=>{const e=document.getElementById('mt-cine');return {vu:!e.hidden,etat:e.dataset.etat||'',cls:e.className,n:(document.getElementById('mtc-n')||{}).textContent||'',
  nom:(e.querySelector('.mtc-nom')||{}).textContent||'',glose:(e.querySelector('.mtc-glose')||{}).textContent||'',
  prev:[...e.querySelectorAll('.mtc-prev>div:not(.h)')].map(r=>r.textContent),rg:[...e.querySelectorAll('.mtc-rg')].map(r=>r.textContent),
  zero:(e.querySelector('.mtc-zero')||{}).textContent||'',res:(e.querySelector('.mtc-res')||{}).className||'',v:(e.querySelector('.mtc-res-v')||{}).textContent||'',
  ec:(e.querySelector('.mtc-res-e')||{}).textContent||'',r2:[...e.querySelectorAll('.mtc-r2')].map(r=>r.className+'|'+r.textContent),essai:!!e.querySelector('.mtc-essai'),
  inerte:document.getElementById('mt-grille').inert,on:document.documentElement.classList.contains('mt-cine-on'),titre:document.title}});
const flash=()=>p.evaluate(()=>{const e=document.getElementById('mt-flash');return {vu:!e.hidden&&!!e.querySelector('.mtf-p'),t:(e.querySelector('.mtf-t')||{}).textContent||'',
  lbl:(e.querySelector('.mtf-tete b')||{}).textContent||'',suite:(e.querySelector('.mtf-a em')||{}).textContent||'',file:MTA.flash.file.length}});
const bulles=()=>p.evaluate(()=>[...document.querySelectorAll('#mt-bulles .mt-bl:not(.sort)')].map(b=>({cls:b.className,b:getComputedStyle(b).getPropertyValue('--mt-c').trim(),t:b.textContent})));
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(900);

// ── Le bouton du bandeau ──
const bt=await p.evaluate(()=>{const b=document.getElementById('mt-lance'),r=b.getBoundingClientRect(),h=document.querySelector('.home-hero').getBoundingClientRect();
  return {vu:!b.hidden&&r.width>0,dans:r.bottom<=h.bottom&&r.left>=h.left,txt:b.textContent}});
ok(bt.vu&&bt.dans,'le bouton « Mode Trading » est dans le bandeau : '+bt.txt);
await p.screenshot({path:S+'shots/mt_bouton_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.home-hero').getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}})});
await p.click('#mt-lance');await p.waitForTimeout(400);await p.clock.runFor(1500);

// ── La salle ──
const s0=await p.evaluate(()=>{const m=document.getElementById('mt');return {on:m.classList.contains('on'),blocs:[...m.querySelectorAll('.mt-b')].map(b=>b.dataset.b),
  paris:document.getElementById('mt-h-paris').textContent,ny:document.getElementById('mt-h-ny').textContent,etat:document.getElementById('mt-etat').textContent,
  tick:document.querySelectorAll('#mt-tick .mt-tk').length,fixe:getComputedStyle(m).position,z:+getComputedStyle(m).zIndex,scroll:getComputedStyle(document.body).overflow}});
ok(s0.on&&s0.fixe==='fixed'&&s0.z>=2000,'la salle s’ouvre au-dessus de l’app');
ok(s0.blocs.length===9,'neuf blocs en mur : '+s0.blocs.join(', '));
ok(/^14:26:0\d$/.test(s0.paris)&&/^08:26:0\d$/.test(s0.ny),'heures de Paris et de New York : '+s0.paris+' / '+s0.ny);
ok(/Avant l’ouverture US/.test(s0.etat)&&/15:30/.test(s0.etat),'état du marché : '+s0.etat);
ok(s0.tick>=10,'bandeau des marchés : '+s0.tick+' pastilles');
ok(s0.scroll==='hidden','la page derrière ne défile plus');

// ── L'assistant à l'ouverture ──
// Le fil contient déjà des titres importants (tarifs de Trump, Waller) : aucun ne s'affiche en grand.
const a0=await p.evaluate(()=>({amorce:MT.fil.amorce,file:MTA.flash.file.length,cur:!!MTA.flash.cur,cache:document.getElementById('mt-flash').hidden,
  imp:(MT.fil.titres||[]).filter(t=>mtImportant(t)==='rouge').length,moment:document.getElementById('mt').dataset.moment,mo:(document.querySelector('.mt-mo')||{}).textContent,
  cs:(document.querySelector('.mt-bf-cs')||{}).textContent,avant:[...document.querySelectorAll('#mt-plan>.mt-b.avant')].map(b=>b.dataset.b).sort().join(','),
  pj:(document.querySelector('.mt-pj')||{}).textContent||'',pjb:!!document.querySelector('.mt-pj .mt-bt.or')}));
ok(a0.amorce&&a0.imp>=2&&!a0.file&&!a0.cur&&a0.cache,'aucun titre déjà là à l’ouverture ne s’affiche en grand ('+a0.imp+' titres importants dans le fil)');
ok(a0.moment==='avant'&&a0.mo==='Pré-ouverture'&&/Relis ton plan/.test(a0.cs),'la salle selon le moment : pré-ouverture, « '+a0.cs+' »');
ok(a0.avant==='briefing,chrono,niveaux','les blocs mis en avant pour la pré-ouverture : '+a0.avant);
ok(/n’est pas posée/.test(a0.pj)&&a0.pjb,'le plan du jour : l’équation n’est pas posée, « Poser mon équation » (action principale)');
const b0=await bulles();
ok(b0.some(b=>/ambre/.test(b.cls)&&/CPI et 2 autres à 14:30/.test(b.t)&&/dans 03:5\d/.test(b.t)&&/Alpha Zero 50K dès 14:28/.test(b.t)&&/TPT Pro 50K avant 14:30/.test(b.t)&&/tu coupes autour, flat de 14:25 à 14:45/.test(b.t)),
  'une bulle à 5 min de l’annonce : les comptes à mettre à plat et ta stratégie'+(b0.length?'':' (aucune bulle)'));
ok(b0.length&&b0.every(b=>b.b),'chaque bulle porte la couleur de son bloc');
await p.screenshot({path:S+'shots/mt_bulle_'+W+'.png'});

// ── Une couleur par bloc ──
// Couleur d'identité (--mt-c), contour teinté (color-mix de la couleur et d'un blanc à 12 %, à la force du bloc),
// liseré du haut et tuile de l'icône ; neuf teintes différentes, bien séparées (OKLab), lisibles sur la plaque.
const lab=h=>{const l=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,[r,g,b]=[0,2,4].map(i=>l(parseInt(h.slice(i+1,i+3),16)/255));
  const L=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),M=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),S2=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*L+.793617785*M-.0040720468*S2,1.9779984951*L-2.428592205*M+.4505937099*S2,.0259040371*L+.7827717662*M-.808675766*S2]};
const lum=c=>{const l=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*l(c[0])+.7152*l(c[1])+.0722*l(c[2])};
const contraste=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const PLAQUE=[16/255,16/255,19/255];
await p.mouse.move(4,4);await p.waitForTimeout(350);   // aucun bloc survolé : le contour au repos
const coul=await p.evaluate(()=>{
  const hex=h=>[0,2,4].map(i=>parseInt(h.replace('#','').slice(i,i+2),16)/255);
  const lire=s=>{const m=(s.match(/-?[\d.]+/g)||[]).map(Number);return /^color\(/.test(s)?{c:m.slice(0,3),a:m.length>3?m[3]:1}:{c:m.slice(0,3).map(v=>v/255),a:m.length>3?m[3]:1}};
  // Sans transition le temps de la mesure (une couleur en cours de transition se lit en oklab).
  const st=document.createElement('style');st.textContent='#mt *,#mt *::before,#mt *::after{transition:none!important}';document.head.appendChild(st);document.body.offsetWidth;
  const o=[...document.querySelectorAll('#mt-plan>.mt-b')].map(e=>{const b=e.dataset.b,B=MT_BLOCS[b],cs=getComputedStyle(e),C=hex(B.c),q=B.cp/100,al=q+(1-q)*.12;
    const att=C.map(v=>(q*v+(1-q)*.12)/al),bo=lire(cs.borderTopColor),ti=lire(getComputedStyle(e.querySelector('.mt-b-i')).borderTopColor);
    return {b,c:cs.getPropertyValue('--mt-c').trim(),hex:B.c,cp:B.cp,bord:bo,ecart:Math.max(...att.map((v,i)=>Math.abs(v-bo.c[i])),Math.abs(bo.a-al)),
      tuile:Math.max(...C.map((v,i)=>Math.abs(v-ti.c[i]))),lis:getComputedStyle(e,'::before').backgroundImage}});
  st.remove();return o;
});
ok(coul.length===9&&coul.every(x=>x.c.toUpperCase()===x.hex.toUpperCase()),'chaque bloc porte sa couleur : '+coul.map(x=>x.b+' '+x.c).join(', '));
ok(new Set(coul.map(x=>x.c.toUpperCase())).size===9,'neuf couleurs toutes différentes');
let dmin=9,paire='';coul.forEach((x,i)=>coul.slice(i+1).forEach(y=>{const A=lab(x.hex),B=lab(y.hex),d=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);if(d<dmin){dmin=d;paire=x.b+'/'+y.b}}));
ok(dmin>=.08,'bien distinctes à l’œil : écart OKLab minimal '+dmin.toFixed(3)+' ('+paire+')');
const interdits={'vert des gains':'#2FCB6E','rouge des pertes':'#F2555A','ambre':'#F5A524','or':'#D4AF37','turquoise':'#14B8A6','cyan':'#22D3EE'};
let pire=9,qui='';coul.forEach(x=>Object.entries(interdits).forEach(([n,h])=>{const A=lab(x.hex),B=lab(h),d=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);if(d<pire){pire=d;qui=x.b+' / '+n}}));
ok(pire>=.07,'loin du vert, du rouge, de l’ambre, de l’or et du turquoise : écart minimal '+pire.toFixed(3)+' ('+qui+')');
ok(coul.every(x=>x.ecart<.025),'le contour de chaque bloc est teinté de sa couleur'+(coul.some(x=>x.ecart>=.025)?' : '+coul.filter(x=>x.ecart>=.025).map(x=>x.b+' '+JSON.stringify(x.bord)).join(' | '):''));
const ctr=coul.map(x=>{const comp=x.bord.c.map((v,i)=>x.bord.a*v+(1-x.bord.a)*PLAQUE[i]);return {b:x.b,icone:contraste(x.hex.match(/\w\w/g).map(h=>parseInt(h,16)/255),PLAQUE),contour:contraste(comp,PLAQUE)}});
ok(ctr.every(x=>x.icone>=3&&x.contour>=3),'contraste ≥ 3:1 des icônes et des contours sur la plaque : '+ctr.map(x=>x.b+' '+x.icone.toFixed(1)+'/'+x.contour.toFixed(2)).join(', '));
ok(coul.every(x=>x.tuile<.02&&x.lis.includes('gradient')),'la tuile de l’icône et le liseré du haut prennent la couleur du bloc');
const tetes=await p.evaluate(()=>[...document.querySelectorAll('#mt-plan>.mt-b>.mt-b-h')].map(h=>({b:h.parentElement.dataset.b,h:Math.round(h.getBoundingClientRect().height),x:h.querySelectorAll('.mt-b-x>*').length,
  i:Math.round(h.querySelector('.mt-b-i').getBoundingClientRect().width)})));
ok(tetes.every(x=>x.x<=1&&x.i===34)&&(mobile||new Set(tetes.map(x=>x.h)).size===1),'en-têtes identiques : icône de 34 px, une seule pastille à droite'+(mobile?'':', '+tetes[0].h+' px de haut')+' ('+tetes.map(x=>x.b+':'+x.h).join(' ')+')');

// ── Le chrono : proche (≤ 5 min) ──
let c=await p.evaluate(()=>{const e=document.querySelector('.mt-ch');return {cls:e.className,t:e.querySelector('.mt-ch-t').textContent,n:(e.querySelector('.mt-ch-n')||{}).textContent,
  zones:[...document.querySelectorAll('.mt-zone')].map(z=>z.textContent),ok:(document.querySelector('.mt-zone-ok')||{}).textContent||'',
  alerte:document.documentElement.classList.contains('mt-alerte-5'),titre:document.title,
  ag:[...document.querySelectorAll('.mt-b-chrono .mt-ag:not(.suite) li')].map(l=>l.querySelector('time').textContent+' '+l.querySelector('b').textContent),
  suite:[...document.querySelectorAll('.mt-b-chrono .mt-ag.suite li')].length}});
ok(/proche/.test(c.cls)&&c.alerte,'à 4 minutes du CPI : cadre ambre');
ok(/CPI m\/m · Core CPI m\/m · CPI y\/y/.test(c.t)&&/Inflation/.test(c.t)&&/14:30/.test(c.t),'le groupe d’annonces : '+c.t);
ok(/^0?3:5\d$/.test(c.n),'le compte à rebours : '+c.n);
ok(/⏱/.test(c.titre)&&/CPI/.test(c.titre),'le titre de l’onglet compte aussi : '+c.titre);
ok(c.zones.some(z=>/Alpha Zero 50K/.test(z)&&/14:28/.test(z)&&/14:32/.test(z)),'Alpha : flat de 14:28 à 14:32 : '+c.zones.join(' | '));
ok(c.zones.some(z=>/TPT Pro 50K/.test(z)&&/Tier 1 interdites/.test(z)),'TPT : Tier 1 interdites');
ok(/1 autre compte/.test(c.ok),'Apex : news autorisées ('+c.ok+')');
ok(c.ag.length===5&&c.ag[0]==='14:30 CPI m/m'&&!c.ag.some(a=>/ECB/.test(a)),'les annonces du jour (USD seulement) : '+c.ag.join(' · '));
ok(c.suite>=2,'ensuite : '+c.suite+' annonces à fort impact');
await p.screenshot({path:S+'shots/mt_mur_'+W+'.png'});
// Ce qui compte maintenant : 4 à 5 lignes, chacune à la couleur de son bloc, qui mènent au bloc et l'allument.
const bf=await p.evaluate(()=>[...document.querySelectorAll('.mt-bf-l')].map(l=>({b:l.dataset.vers,c:getComputedStyle(l).getPropertyValue('--mt-c').trim(),bt:l.tagName==='BUTTON',
  t:l.textContent,h:Math.round(l.getBoundingClientRect().height)})));
const cBloc=await p.evaluate(()=>Object.fromEntries(Object.entries(MT_BLOCS).map(([k,v])=>[k,v.c])));
ok(bf.length>=4&&bf.length<=5&&bf.every(l=>cBloc[l.b]&&l.c.toUpperCase()===cBloc[l.b].toUpperCase()&&l.bt)&&new Set(bf.map(l=>l.b)).size===bf.length,
  'le briefing : '+bf.length+' lignes, chacune à la couleur de son bloc ('+bf.map(l=>l.b).join(', ')+')');
ok(bf[0].b==='chrono'&&/CPI et 2 autres/.test(bf[0].t)&&/14:30/.test(bf[0].t),'la plus pressante d’abord : '+bf[0].t);
ok(bf.some(l=>l.b==='comptes'&&/2 comptes à plat pour CPI/.test(l.t)&&/Apex EOD 50K : \$650 de drawdown/.test(l.t)),'tes comptes : à plat pour l’annonce, le drawdown le plus court');
const spt=await p.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('mt')).scrollPaddingTop)||0);
for(const l of bf){
  await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});await p.waitForTimeout(80);
  await p.click('.mt-bf-l[data-vers="'+l.b+'"]');
  const ecl=await p.evaluate(b=>{const e=document.getElementById('mt-b-'+b);return {on:e.classList.contains('mt-eclaire'),halo:getComputedStyle(e,'::after').boxShadow}},l.b);
  // Le défilement est doux (et part avec un temps de retard dans le navigateur de test) : on attend qu'il soit arrivé.
  await p.waitForFunction(([b,spt])=>{const e=document.getElementById('mt-b-'+b),m=document.getElementById('mt');
    return Math.abs(e.getBoundingClientRect().top-spt)<4||m.scrollTop+m.clientHeight>=m.scrollHeight-2},[l.b,spt],{timeout:5000,polling:100}).catch(()=>{});
  await p.waitForTimeout(150);
  const r=await p.evaluate(b=>{const e=document.getElementById('mt-b-'+b),q=e.getBoundingClientRect(),m=document.getElementById('mt');
    return {focus:document.activeElement===e,top:Math.round(q.top),fin:m.scrollTop+m.clientHeight>=m.scrollHeight-2,h:innerHeight}},l.b);
  ok(ecl.on&&r.focus&&(Math.abs(r.top-spt)<30||r.fin&&r.top<r.h-80)&&ecl.halo.includes('rgb'),'la ligne « '+l.b+' » mène à son bloc et l’allume (haut du bloc à '+r.top+' px)');
  if(l.b==='comptes')await p.screenshot({path:S+'shots/mt_briefing_lien_'+W+'.png'});
}
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
// Un bloc masqué : sa ligne reste, sans lien.
const off=await p.evaluate(()=>{const D=mtDispo();D.caches.push('chrono');mtGrille();const l=document.querySelector('.mt-bf-l[data-vers="chrono"]');
  const o={vu:!!l,bt:!!l&&l.tagName==='BUTTON',off:!!l&&l.classList.contains('off'),fl:!!l&&!!l.querySelector('svg')};D.caches.splice(D.caches.indexOf('chrono'),1);mtGrille();return o});
ok(off.vu&&!off.bt&&off.off&&!off.fl,'un bloc masqué : sa ligne du briefing reste, sans lien');

// ── Imminent (≤ 1 min) : l'horloge s'arrête à 50 s de l'annonce, puis avance pas à pas ──
maintenant=cpi-50e3;await p.clock.pauseAt(cpi-50e3);await p.clock.runFor(1100);await p.waitForTimeout(150);
c=await p.evaluate(()=>({cls:document.querySelector('.mt-ch').className,a1:document.documentElement.classList.contains('mt-alerte-1'),a5:document.documentElement.classList.contains('mt-alerte-5'),n:document.querySelector('.mt-ch-n').textContent}));
ok(/imminent/.test(c.cls)&&c.a1&&!c.a5,'à moins d’une minute : cadre rouge ('+c.n+')');
let k=await cine();
ok(!k.vu,'à 49 s : pas encore de compte à rebours plein écran');
const b1=await bulles();
ok(b1.some(b=>/rouge/.test(b.cls)&&/À plat maintenant · Alpha Zero 50K/.test(b.t)&&/14:28 à 14:32/.test(b.t)),'la zone news d’Alpha commence à 14:28 : bulle rouge « À plat maintenant »');
await p.screenshot({path:S+'shots/mt_imminent_'+W+'.png'});

// ── 30 s avant : la salle s'assombrit, le chrono géant prend le centre ──
await p.clock.runFor(21000);await p.waitForTimeout(100);
k=await cine();
ok(k.vu&&k.etat==='compte'&&+k.n>=26&&+k.n<=30,'30 s avant l’annonce : le compte à rebours plein écran ('+k.n+' s)');
ok(/CPI m\/m.*Core CPI m\/m.*CPI y\/y/.test(k.nom)&&/Inflation \(CPI\)/.test(k.glose),'l’annonce et sa glose : '+k.nom+' — '+k.glose);
ok(k.prev.length===3&&/0\.3%/.test(k.prev[0])&&/0\.4%/.test(k.prev[0]),'prévu et précédent : '+k.prev.join(' | '));
ok(k.rg.some(r=>/Alpha Zero 50K : sois flat de 14:28 à 14:32 \(±2 min\)/.test(r))&&k.rg.some(r=>/TPT Pro 50K : annonces Tier 1 interdites, sois flat avant 14:30/.test(r))
  &&k.rg.some(r=>/1 autre compte : news autorisées/.test(r))&&k.rg.some(r=>/Ta stratégie : tu coupes autour, flat de 14:25 à 14:45/.test(r)),'la règle news de chaque firme et ta stratégie : '+k.rg.join(' | '));
ok(k.inerte&&k.on&&/⏱ 00:2\d · CPI/.test(k.titre),'la salle derrière est inerte, le titre de l’onglet compte ('+k.titre+')');
const sombre=await p.evaluate(()=>{const v=document.querySelector('#mt-cine .mtc-voile'),r=v.getBoundingClientRect(),cs=getComputedStyle(v),arc=document.getElementById('mtc-arc');
  return {plein:r.left<=0&&r.top<=0&&r.right>=innerWidth&&r.bottom>=innerHeight,flou:/blur/.test(cs.backdropFilter||cs.webkitBackdropFilter||''),fond:cs.backgroundImage,
    bandes:document.querySelectorAll('#mt-cine .mtc-bande').length,off:+arc.getAttribute('stroke-dashoffset'),crans:document.querySelectorAll('#mt-cine .mtc-cran.off').length,
    focus:document.activeElement&&document.activeElement.classList.contains('mtc-scene')}});
ok(sombre.plein&&sombre.flou&&/rgba\(0, 0, 0, 0\.9/.test(sombre.fond)&&sombre.bandes===2,'toute la salle s’assombrit (voile flou sur tout l’écran, deux bandes de cinéma)');
ok(sombre.off>0&&sombre.crans>=1,'l’anneau se vide et les crans s’éteignent ('+sombre.crans+' éteints)');
ok(sombre.focus,'le focus passe sur le compte à rebours (Échap le ferme)');
await p.clock.runFor(1500);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_cine_'+W+'.png'});
// Un titre rouge arrive pendant le compte à rebours : il attend.
titres.push([cpi-20e3,'White House says chip tariffs will start on Monday']);
maintenant=cpi-19e3;await p.clock.runFor(Math.max(0,cpi-19e3-await p.evaluate(()=>Date.now())));await p.evaluate(()=>mtFil());await p.waitForTimeout(300);await p.clock.runFor(300);
let f=await flash();
ok(!f.vu&&f.file===1,'un titre rouge arrivé pendant le compte à rebours attend (jamais par-dessus)');
// Les dernières secondes
await p.clock.runFor(Math.max(0,cpi-3e3-await p.evaluate(()=>Date.now())));await p.clock.runFor(300);await p.waitForTimeout(100);
k=await cine();
ok(/fin10/.test(k.cls)&&/fin3/.test(k.cls)&&k.n==='3','les dernières secondes : le chiffre rougit et bat plus fort ('+k.n+')');
await p.screenshot({path:S+'shots/mt_cine_fin_'+W+'.png'});
// Zéro : « C'est tombé », en attendant le chiffre
await p.clock.runFor(3500);await p.waitForTimeout(400);await p.clock.runFor(300);
k=await cine();
ok(k.etat==='zero'&&/C’est tombé/.test(k.zero)&&/en attente du chiffre/.test(k.zero)&&/C’est tombé · CPI/.test(k.titre),'à zéro : « C’est tombé », en attente du chiffre ('+k.titre+')');
await p.clock.runFor(1200);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_cine_zero_'+W+'.png'});
// Le chiffre arrive dans le fil (relu toutes les 5 s) : il s'affiche en grand
maintenant=cpi+7e3;await p.clock.runFor(5000);await p.waitForTimeout(400);await p.clock.runFor(500);
k=await cine();
ok(k.etat==='chiffre'&&k.v==='0.4%'&&/haut/.test(k.res)&&k.ec==='Au-dessus des attentes','le chiffre tombé en grand : '+k.v+' · '+k.ec);
ok(k.r2.length===2&&/egal/.test(k.r2[0])&&/0\.3%/.test(k.r2[0])&&/bas/.test(k.r2[1])&&/2\.8%/.test(k.r2[1]),'les autres chiffres du groupe : '+k.r2.map(x=>x.split('|')[1]).join(' · '));
f=await flash();
ok(!f.vu&&f.file===1,'le titre rouge attend toujours');
await p.clock.runFor(1200);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_cine_chiffre_'+W+'.png'});
// Une douzaine de secondes, puis la salle revient… et le titre en attente passe
await p.clock.runFor(12000);await p.clock.runFor(1000);await p.waitForTimeout(100);
k=await cine();
const fait=await p.evaluate(()=>Object.entries(MTA.faits).map(([c,v])=>v).join(','));
ok(!k.vu&&!k.on&&!k.inerte&&/fin/.test(fait),'la salle revient : plus de voile, la salle répond de nouveau');
await p.clock.runFor(1000);await p.waitForTimeout(100);
f=await flash();
ok(f.vu&&f.lbl==='Important'&&/White House says chip tariffs/.test(f.t),'puis le titre rouge s’affiche en grand : « '+f.t+' »');
await p.clock.runFor(1200);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_flash_'+W+'.png'});
// Un autre titre rouge arrive pendant que le premier est affiché : il fait la queue.
maintenant=cpi+45000;await p.evaluate(()=>mtFil());await p.waitForTimeout(300);await p.clock.runFor(200);
// ── La file des titres en grand ──
f=await flash();
ok(f.vu&&/White House/.test(f.t)&&f.suite==='+1 à suivre','la file d’attente : un autre titre suit ('+f.suite+')');
await p.clock.runFor(400);
await p.click('#mt-flash .mtf-p .mtf-t');
const fl1=await p.evaluate(()=>{const li=[...document.querySelectorAll('.mt-fil li')].find(l=>/White House/.test(l.textContent));return {flashe:!!li&&li.classList.contains('flashe'),vole:!!document.querySelector('#mt-flash .mtf-p.vole')}});
ok(fl1.flashe,'un clic le ferme : il rejoint le fil, qui l’allume'+(fl1.vole?' (la plaque vole jusqu’à sa ligne)':''));
await p.clock.runFor(900);await p.waitForTimeout(100);
f=await flash();
ok(f.vu&&/Nasdaq futures drop/.test(f.t)&&!f.suite,'le titre suivant prend la place : « '+f.t+' »');
await p.keyboard.press('Escape');await p.clock.runFor(900);await p.waitForTimeout(100);
f=await flash();
const fl2=await p.evaluate(()=>({n:Object.keys(MT.fil.flashes).length,on:document.getElementById('mt').classList.contains('on')}));
ok(!f.vu&&!f.file&&fl2.n===2&&fl2.on,'Échap ferme toute la file, la salle reste ouverte');
await calmer();

// ── C'est tombé : le chiffre lu dans le fil ──
await p.clock.runFor(Math.max(0,cpi+45000-await p.evaluate(()=>Date.now())));await p.evaluate(()=>mtFil());await p.waitForTimeout(300);await p.clock.runFor(300);
c=await p.evaluate(()=>({cls:document.querySelector('.mt-ch').className,res:[...document.querySelectorAll('.mt-res')].map(r=>r.textContent),
  a:document.documentElement.classList.contains('mt-alerte-1')||document.documentElement.classList.contains('mt-alerte-5'),
  ag:[...document.querySelectorAll('.mt-b-chrono .mt-ag:not(.suite) li.passe .mt-ag-r')].map(e=>e.textContent),neuf:document.querySelectorAll('.mt-fil li.recent').length}));
ok(/tombe/.test(c.cls)&&!c.a,'c’est tombé : plus d’alerte');
ok(c.res.length===3&&/0\.4%/.test(c.res[0])&&/Au-dessus des attentes/.test(c.res[0])&&/Conforme/.test(c.res[1])&&/2\.8%/.test(c.res[2])&&/En dessous/.test(c.res[2]),'les trois chiffres : '+c.res.join(' | '));
ok(c.ag.length===3,'les annonces passées du jour montrent leur chiffre');
ok(c.neuf>=1,'les nouveaux titres du fil s’allument ('+c.neuf+')');
// La suite d'origine (glisser, redimensionner…) laisse le temps s'écouler, comme avant.
await p.clock.resume();
await p.evaluate(()=>{const b=document.querySelector('.mt-b-chrono'),m=document.getElementById('mt');if(b.getBoundingClientRect().top>innerHeight-200)b.scrollIntoView({block:'start'})});
await p.screenshot({path:S+'shots/mt_tombe_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.mt-b-chrono').getBoundingClientRect();return {x:b.x,y:Math.max(0,b.y),width:b.width,height:Math.min(b.height,innerHeight-b.y)}})});


// ── Tes comptes en séance ──
const cp=await p.evaluate(()=>[...document.querySelectorAll('.mt-cpt')].map(a=>({n:a.querySelector('.mt-cpt-n b').textContent,flat:(a.querySelector('.mt-flat span')||{}).textContent,
  kv:[...a.querySelectorAll('.mt-kv')].map(k=>k.querySelector('em').textContent+'='+k.querySelector('b').textContent),r:(a.querySelector('.mt-cpt-r')||{}).textContent||''})));
ok(cp.length===3,'trois comptes choisis : '+cp.map(x=>x.n).join(', '));
const al=cp.find(x=>/Alpha/.test(x.n)),ap=cp.find(x=>/Apex/.test(x.n)),tp=cp.find(x=>/TPT/.test(x.n));
ok(al&&al.flat==='Flat 22:20'&&ap.flat==='Flat 22:59'&&tp.flat==='Flat 23:00','heures de flat des firmes : '+cp.map(x=>x.flat).join(' · '));
ok(al&&al.kv.includes('Perte max du jour=$1,000')&&al.kv.some(k=>/^News=±2 min$/.test(k))&&/10 ticks/.test(al.r),'Alpha : perte max, news ±2 min, règle de scalping');
ok(ap&&ap.kv.some(k=>/^Drawdown=\$/.test(k))&&ap.kv.includes('Taille max=6 minis'),'Apex : drawdown restant et taille max : '+ap.kv.join(' · '));
// Choisir les comptes
await p.click('.mt-b-comptes .mt-b-x .mt-lien');await p.waitForTimeout(150);
const nbChips=await p.locator('.mt-choix .mt-chip').count();
await p.locator('.mt-choix .mt-chip.on').first().click();await p.waitForTimeout(150);
const apres=await p.evaluate(()=>({n:document.querySelectorAll('.mt-cpt').length,pref:JSON.parse(localStorage.getItem('jd-mt')).comptes.length}));
ok(nbChips>3&&apres.n===2&&apres.pref===2,'retirer un compte de la séance : '+apres.n+' comptes, gardé');
await p.locator('.mt-choix .mt-chip:not(.on)').filter({hasText:'Alpha Zero'}).click().catch(()=>{});
await p.evaluate(()=>{const P=mtPref();P.comptes=['MT-ALPHA','MT-APEX','MT-TPT'];mtGarder();MT.choix=false;['comptes','discipline','chrono','briefing'].forEach(mtRendreBloc)});

// ── Ta discipline ──
const ds=await p.evaluate(()=>({it:[...document.querySelectorAll('.mt-b-discipline .mt-it')].map(i=>i.querySelector('b').textContent),
  etat:document.querySelector('.mt-ses-s').textContent,moi:document.querySelectorAll('.mt-ses-l .moi').length,
  tags:[...document.querySelectorAll('.mt-dsc-tag')].map(t=>t.textContent)}));
ok(ds.it.includes('Équation du risque remplie')&&ds.it.includes('Pas de trade 2 minutes autour des news')&&!ds.it.includes('Règle du week-end'),'tes règles du jour : '+ds.it.length+' ('+ds.it.join(' · ')+')');
ok(/Hors de tes horaires/.test(ds.etat)&&ds.moi>=2,'tes horaires sur la frise des sessions : '+ds.etat);
ok(ds.tags.length>=2&&ds.tags.every(t=>/hors fenêtre/.test(t)),'chaque horaire dit où tu en es maintenant');
await p.click('.mt-b-discipline .mt-it >> nth=0');await p.waitForTimeout(150);
const ck=await p.evaluate(()=>{const d=riskData().days[todayISO()];return {k:Object.keys(d.checks),v:d.verdict,on:document.querySelectorAll('.mt-b-discipline .mt-it.on').length,sc:document.querySelector('.mt-dsc-sc').textContent}});
ok(ck.k.length===1&&ck.on===1&&ck.v&&/^1\/\d+$/.test(ck.sc),'cocher une règle : elle rejoint le bilan du soir ('+ck.k[0]+', verdict '+ck.v+')');

// ── Le fil ──
const f0=await p.evaluate(()=>document.querySelectorAll('.mt-fil li').length);
await p.click('.mt-b-fil .mt-rail button:has-text("Important")');await p.waitForTimeout(100);
const f1=await p.evaluate(()=>({n:document.querySelectorAll('.mt-fil li').length,r:document.querySelectorAll('.mt-fil li.fj-rouge').length,d:document.querySelectorAll('.mt-tag-d').length,
  fond:(()=>{const l=document.querySelector('.mt-fil li.fj-rouge');return l?getComputedStyle(l).backgroundColor+'|'+getComputedStyle(l).backgroundImage+'|'+getComputedStyle(l.querySelector('a')).color:''})()}));
ok(f1.n<f0&&f1.n===f1.r&&f1.d===0,'filtre « Important » : les titres rouges de FinancialJuice seulement, '+f1.n+' sur '+f0);
ok(f1.fond==='rgb(180, 35, 42)|none|rgb(255, 255, 255)','une info rouge chez FinancialJuice : fond rouge plein, texte blanc ('+f1.fond+')');
await p.click('.mt-b-fil .mt-rail button:has-text("Tout")');await p.waitForTimeout(100);
const fRouge=await p.evaluate(()=>({rouges:[...document.querySelectorAll('.mt-fil li.fj-rouge a')].map(a=>a.textContent),trait:[...document.querySelectorAll('.mt-fil li:not(.fj-rouge)')].filter(l=>{const b=getComputedStyle(l,'::before').backgroundColor;return /rgb\(242, 85, 90\)/.test(b)}).length,
  nvidia:!!document.querySelector('.mt-fil li:not(.fj-rouge) a[href$="/0"]')}));
ok(fRouge.trait===0&&fRouge.nvidia&&fRouge.rouges.every(t=>/Waller|Trump|Nasdaq futures|White House/.test(t)),'« Tout » : seuls les titres rouges de FinancialJuice sont en rouge, aucun trait rouge deviné par mots-clés (Nvidia reste neutre)');
await p.click('.mt-b-fil .mt-rail button:has-text("Important")');await p.waitForTimeout(100);
await p.click('.mt-b-fil .mt-rail button:has-text("Mes mots")');await p.waitForTimeout(100);
await p.fill('#mt-mot','yuan');await p.press('#mt-mot','Enter');await p.waitForTimeout(100);
const f2=await p.evaluate(()=>({n:document.querySelectorAll('.mt-fil li').length,m:document.querySelectorAll('.mt-fil mark').length,mots:JSON.parse(localStorage.getItem('jd-mt')).mots}));
ok(f2.n===1&&f2.m===1&&f2.mots[0]==='yuan','« Mes mots » : le titre ressort surligné dans la couleur du fil, le mot est gardé');
await p.click('.mt-b-fil .mt-rail button:has-text("Tout")');

// ── Niveaux, mouvement attendu, poids lourds, briefing ──
const nv=await p.evaluate(()=>({nq:[...document.querySelectorAll('.mt-niv')[0].querySelectorAll('li')].map(l=>l.querySelector('code').textContent),
  prix:document.querySelector('.mt-niv li.prix b').textContent,dif:(document.querySelector('#mt-x-niveaux .mt-pil')||{}).textContent||'',
  mv:[...document.querySelectorAll('.mt-mv-h em')].map(e=>e.childNodes[0].textContent),mvp:document.querySelector('.mt-mv p').textContent,
  ld:document.querySelectorAll('.mt-lds li').length,res:[...document.querySelectorAll('.mt-res-c')].map(e=>e.textContent),proche:document.querySelectorAll('.mt-res-c.proche').length,
  bf:document.querySelector('.mt-bf-ph').textContent,bfc:getComputedStyle(document.querySelector('.mt-bf-ph')).color}));
ok(nv.nq.join(',')==='PDH,ONH,Prix,PDC,ONL,PDL'&&nv.prix==='31,000.00','l’échelle des niveaux NQ : '+nv.nq.join(' › '));
ok(await p.evaluate(()=>document.querySelectorAll('.mt-niv').length===1&&/^NQ/.test(document.querySelector('.mt-niv-h b').textContent)&&!/\bES\b/.test(document.querySelector('.mt-b-niveaux').textContent)),'les niveaux du jour : le NQ seul, plus l’ES');
ok(/Différé ~1\d min/.test(nv.dif),'le retard des cours est dit : '+nv.dif);
ok(nv.mv[0]==='±429 pts'&&/\+24 pts/.test(nv.mvp)&&/6 %/.test(nv.mvp),'mouvement attendu NQ : '+nv.mv[0]+' — '+nv.mvp);
ok(nv.ld===8&&nv.proche===1&&nv.res.some(r=>/demain soir/.test(r)),'poids lourds : 8, Nvidia publie demain : '+nv.res.join(' · '));
ok(/3 annonces à fort impact/.test(nv.bf)&&/±429 pts/.test(nv.bf)&&/^rgb\(255, 255, 255\)$/.test(nv.bfc),'le briefing, une phrase-titre neutre (blanche) : '+nv.bf);

// ── Attraper, poser, redimensionner ──
// Les places visées (les blocs y glissent en 0,3 s) : left, top, largeur et hauteur écrites par mtDisposer.
const plan=()=>p.evaluate(()=>{const o={};document.querySelectorAll('#mt-plan>.mt-b').forEach(b=>{const s=b.style;
  o[b.dataset.b]={x:Math.round(parseFloat(s.left)),y:Math.round(parseFloat(s.top)),w:Math.round(parseFloat(s.width)),h:Math.round(s.height==='auto'?b.offsetHeight:parseFloat(s.height))}});return o});
// Amener un bloc à l'écran et donner la position de son titre.
const titre=b=>p.evaluate(b=>{const m=document.getElementById('mt'),e=document.querySelector('.mt-b-'+b);m.scrollTop=Math.max(0,parseFloat(e.style.top)-260);
  const r=e.querySelector('h3').getBoundingClientRect();return {x:r.left+20,y:r.top+8}},b);
const prefMur=()=>p.evaluate(()=>{const P=JSON.parse(localStorage.getItem('jd-mt')||'{}');const o={};((P.mur||{}).blocs||[]).forEach(b=>o[b.b]=b);return o});
const chevauche=L=>{const k=Object.keys(L);for(const a of k)for(const b of k)if(a<b){const A=L[a],B=L[b];if(A.x<B.x+B.w-1&&B.x<A.x+A.w-1&&A.y<B.y+B.h-1&&B.y<A.y+A.h-1)return a+'/'+b}return ''};
// Migration : une ancienne disposition en colonnes devient une grille.
const mig=await p.evaluate(()=>{const d=mtDispoPropre({cols:[['fil'],['chrono','comptes'],['briefing']],caches:['carte']},'mur');return {n:d.blocs.length,fil:d.blocs.find(b=>b.b==='fil'),br:d.blocs.find(b=>b.b==='briefing'),c:d.caches}});
ok(mig.n===9&&mig.fil.x===0&&mig.fil.w===4&&mig.br.x===8&&mig.c[0]==='carte','ancienne disposition en colonnes reprise dans la grille');
if(!mobile){
  const L0=await plan();
  ok(!chevauche(L0)&&L0.briefing.y<L0.chrono.y&&L0.briefing.w>L0.chrono.w*2.5&&L0.chrono.y===L0.comptes.y&&L0.chrono.x<L0.comptes.x&&L0.comptes.x<L0.fil.x,
    'départ : le briefing en bandeau, trois colonnes dessous, aucun bloc ne se chevauche'+(chevauche(L0)?' ('+chevauche(L0)+' '+JSON.stringify(L0)+')':''));
  // Glisser le fil (à droite) tout en haut à gauche, par son titre
  const t=await titre('fil');
  await p.mouse.move(t.x,t.y);await p.mouse.down();
  const yH=await p.evaluate(()=>document.getElementById('mt-plan').getBoundingClientRect().top+10);
  for(let i=1;i<=12;i++)await p.mouse.move(t.x-(t.x-90)*i/12,t.y-(t.y-yH)*i/12);
  const pendant=await p.evaluate(()=>{const om=getComputedStyle(document.getElementById('mt-ombre')),m=(om.borderTopColor.match(/-?[\d.]+/g)||[]).map(Number),cf=MT_BLOCS.fil.c;
    const rgb=/^color\(/.test(om.borderTopColor)?m.slice(0,3):m.slice(0,3).map(v=>v/255),C=[0,2,4].map(i=>parseInt(cf.slice(i+1,i+3),16)/255);
    return {glisse:document.getElementById('mt').classList.contains('glisse'),ombre:om.display,prise:document.querySelector('.mt-b-fil').classList.contains('prise'),
      c:om.getPropertyValue('--mt-c').trim(),ecart:Math.max(...C.map((v,i)=>Math.abs(v-rgb[i]))),bord:om.borderTopColor}});
  await p.screenshot({path:S+'shots/mt_glisse_'+W+'.png'});
  await p.mouse.up();await p.waitForTimeout(450);
  const L1=await plan(),P1=await prefMur();
  ok(pendant.glisse&&pendant.ombre==='block'&&pendant.prise,'pendant le geste : le bloc suit la souris, une ombre montre sa place');
  ok(pendant.c.toUpperCase()===cBloc.fil.toUpperCase()&&pendant.ecart<.02,'l’ombre de dépôt prend la couleur du bloc tenu (orange du fil : '+pendant.bord+')');
  ok(P1.fil.x===0&&P1.fil.y===0&&L1.fil.x===L0.chrono.x&&L1.chrono.y>L1.fil.y&&!chevauche(L1),'le fil posé en haut à gauche, le chrono descend dessous (gardé)'+(chevauche(L1)?' '+chevauche(L1):''));
  ok(await p.evaluate(()=>!document.getElementById('mt').classList.contains('glisse')),'lâché : plus d’ombre');
  // Le clic qui suit un glisser ne déclenche rien, le suivant oui
  await p.click('.mt-b-fil .mt-b-x button:has-text("Important")');await p.waitForTimeout(80);
  ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).filtre==='important'),'les boutons du titre marchent toujours (filtre du fil)');
  await p.click('.mt-b-fil .mt-b-x button:has-text("Tout")');await p.waitForTimeout(80);
  // Redimensionner la discipline par son coin : plus large, moins haut
  const c=await p.evaluate(()=>{const m=document.getElementById('mt'),e=document.querySelector('.mt-b-discipline');m.scrollTop=Math.max(0,parseFloat(e.style.top)+e.offsetHeight-500);const r=e.querySelector('.mt-rz.se').getBoundingClientRect();return {x:r.left+11,y:r.top+11}});
  const avant=(await plan()).discipline;
  await p.mouse.move(c.x,c.y);await p.mouse.down();for(let i=1;i<=8;i++)await p.mouse.move(c.x+260*i/8,c.y-200*i/8);await p.mouse.up();await p.waitForTimeout(450);
  const L2=await plan(),P2=await prefMur();
  ok(P2.discipline.w>=6&&!P2.discipline.auto&&L2.discipline.w>avant.w+200&&L2.discipline.h<avant.h-150&&!chevauche(L2),'le coin redimensionne : '+avant.w+'×'+avant.h+' → '+L2.discipline.w+'×'+L2.discipline.h+' ('+P2.discipline.w+' colonnes)');
  ok(await p.evaluate(()=>{const c=document.querySelector('.mt-b-discipline>.mt-b-c');return getComputedStyle(c).overflowY==='auto'}),'un bloc plus petit que son contenu défile à l’intérieur');
  await p.screenshot({path:S+'shots/mt_taille_'+W+'.png'});
  // Double-clic sur le coin : la hauteur suit de nouveau le contenu
  await p.evaluate(()=>{const m=document.getElementById('mt'),e=document.querySelector('.mt-b-discipline');m.scrollTop=Math.max(0,parseFloat(e.style.top)+e.offsetHeight-500)});await p.dblclick('.mt-b-discipline .mt-rz.se');await p.waitForTimeout(400);
  ok((await prefMur()).discipline.auto===true&&await p.evaluate(()=>{const e=document.querySelector('.mt-b-discipline');return e.style.height==='auto'&&!e.classList.contains('fixe')}),'double-clic sur le coin : la hauteur suit de nouveau le contenu');
  // Au clavier : la poignée
  const k0=(await prefMur()).mouvement;
  // (Plus large, il gagne une colonne occupée plus haut par la discipline : il peut alors redescendre sous elle.)
  await p.focus('.mt-b-mouvement .mt-poignee');await p.keyboard.press('ArrowUp');await p.waitForTimeout(300);
  const k1=await prefMur();
  await p.keyboard.press('Shift+ArrowRight');await p.waitForTimeout(400);
  const k2=await prefMur(),kc=chevauche(await plan()),kok=k1.mouvement.y<k0.y&&k2.mouvement.w===k0.w+1&&!kc;
  ok(kok,'au clavier : ↑ monte le bloc, Maj + → l’élargit'+(kok?'':' ('+JSON.stringify({avant:k0,haut:k1.mouvement,large:k2.mouvement,chevauche:kc})+')'));
  // Échap pendant un geste : tout revient
  const L3=await plan();
  for(let k=0;k<3;k++){const t2=await titre('niveaux');await p.mouse.move(t2.x,t2.y);await p.mouse.down();
    if(await p.evaluate(()=>!!(MT.prise&&MT.prise.o.b==='niveaux'))){for(let i=1;i<=6;i++)await p.mouse.move(t2.x+500*i/6,t2.y+40*i/6);break}
    await p.mouse.up();await p.waitForTimeout(300);}
  // Chrome cale les mouvements de souris sur l'image suivante, pas les touches : sur une machine chargée,
  // Échap arrivait avant que le geste ait commencé (et fermait la salle). On attend que le geste soit pris.
  await p.waitForFunction(()=>window.MT&&MT.glisse,null,{timeout:3000}).catch(()=>{});
  await p.keyboard.press('Escape');await p.mouse.up();await p.waitForTimeout(450);
  const L4=await plan();
  ok(L4.niveaux.x===L3.niveaux.x&&L4.niveaux.y===L3.niveaux.y&&await p.evaluate(()=>document.getElementById('mt').classList.contains('on')),'Échap pendant un geste : le bloc revient, la salle reste ouverte');
  // Fermer et rouvrir : la disposition est gardée
  await p.evaluate(()=>{mtFermer();MT.pref=null});await p.clock.runFor(400);await p.evaluate(()=>mtOuvrir());await p.waitForTimeout(400);await p.clock.runFor(1500);
  const L5=await plan();
  ok(Math.abs(L5.fil.x-L4.fil.x)<2&&Math.abs(L5.fil.y-L4.fil.y)<2&&Math.abs(L5.mouvement.w-L4.mouvement.w)<2,'rouverte, la salle garde la disposition');
}
// ── Personnaliser ──
await p.click('.mt-act .mt-perso-b');await p.waitForTimeout(150);
const e0=await p.evaluate(()=>({ed:document.getElementById('mt').classList.contains('edition'),ebs:document.querySelectorAll('.mt-ebs').length,panneau:!document.getElementById('mt-edit').hidden,
  fl:document.querySelectorAll('.mt-eb[aria-label="Monter"]').length}));
ok(e0.ed&&e0.ebs===9&&e0.panneau&&(mobile?e0.fl===9:e0.fl===0),'Personnaliser : '+(mobile?'monter, descendre et masquer':'masquer')+' sur chaque bloc');
await p.click('.mt-b-briefing .mt-eb[aria-label="Masquer ce bloc"]');await p.waitForTimeout(100);
if(mobile){
  const o0=await p.evaluate(()=>[...document.querySelectorAll('#mt-plan>.mt-b')].sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(b=>b.dataset.b));
  await p.click('.mt-b-'+o0[1]+' .mt-eb[aria-label="Monter"]');await p.waitForTimeout(150);
  const o1=await p.evaluate(()=>[...document.querySelectorAll('#mt-plan>.mt-b')].sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(b=>b.dataset.b));
  ok(o1[0]===o0[1]&&o1[1]===o0[0],'sur mobile, « Monter » passe le bloc devant : '+o1.slice(0,3).join(', '));
}else{
  await p.click('#mt-edit .mt-sw:has-text("Verrouiller")');await p.waitForTimeout(80);
  const Lv=await plan(),t3=await titre('fil');
  await p.mouse.move(t3.x,t3.y);await p.mouse.down();for(let i=1;i<=6;i++)await p.mouse.move(t3.x+500*i/6,t3.y+300*i/6);await p.mouse.up();await p.waitForTimeout(350);
  const Lv2=await plan();
  ok(Lv2.fil.x===Lv.fil.x&&Lv2.fil.y===Lv.fil.y&&await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).verrou===true),'disposition verrouillée : plus rien ne bouge');
  await p.click('#mt-edit .mt-sw:has-text("Verrouiller")');await p.waitForTimeout(80);
}
const e1=await p.evaluate(()=>{const P=JSON.parse(localStorage.getItem('jd-mt')),ch=document.querySelector('#mt-edit .mt-chip-b'),pt=ch&&ch.querySelector('.mt-pt');
  return {caches:P.mur.caches,br:!!document.querySelector('.mt-b-briefing'),chip:!!ch,c:ch&&getComputedStyle(ch).getPropertyValue('--mt-c').trim(),pt:pt&&getComputedStyle(pt).backgroundColor,
    eb:[...document.querySelectorAll('.mt-eb')].map(b=>Math.min(b.getBoundingClientRect().width,b.getBoundingClientRect().height))}});
ok(e1.caches.includes('briefing')&&!e1.br&&e1.chip,'masquer : le bloc quitte la grille et attend dans « Masqués » (gardé)');
ok(e1.c&&e1.c.toUpperCase()===cBloc.briefing.toUpperCase()&&/rgb\(220, 223, 229\)/.test(e1.pt),'dans « Masqués », la pastille du bloc a sa couleur ('+e1.pt+')');
if(mobile)ok(e1.eb.length&&Math.min(...e1.eb)>=40,'au doigt, les boutons Monter / Descendre / Masquer font au moins 40 px ('+Math.min(...e1.eb)+')');
await p.screenshot({path:S+'shots/mt_edition_'+W+'.png'});
await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(100);
const e2=await p.evaluate(()=>({n:document.querySelectorAll('.mt-b').length,br:!!document.querySelector('.mt-b-briefing')}));
ok(e2.n===8&&!e2.br,'Terminé : le bloc masqué reste caché');
await p.click('.mt-act .mt-perso-b');await p.click('#mt-edit .mt-bt:has-text("Rétablir")');await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(400);
const L6=await plan(),P6=await prefMur();
ok(Object.keys(L6).length===9&&P6.fil.x===8&&P6.chrono.x===0&&P6.briefing.w===12&&!chevauche(L6),'Rétablir : la disposition d’origine revient');

// ── Colonne ──
if(!mobile){
  await p.click('.mt-rail button:has-text("Colonne")');await p.waitForTimeout(400);
  const co=await p.evaluate(()=>{const g=document.getElementById('mt-plan').getBoundingClientRect(),B=[...document.querySelectorAll('#mt-plan>.mt-b')].map(b=>b.getBoundingClientRect());
    return {w:Math.round(g.width),n:B.length,memes:B.every(r=>Math.abs(r.left-B[0].left)<1&&Math.abs(r.width-B[0].width)<1),f:JSON.parse(localStorage.getItem('jd-mt')).format,
      e:getComputedStyle(document.querySelector('.mt-rz.e')).display}});
  ok(co.memes&&co.w<=560&&co.n===7&&co.f==='colonne'&&co.e==='none','format Colonne : une colonne de '+co.w+' px, '+co.n+' blocs, seule la hauteur se règle');
  await p.screenshot({path:S+'shots/mt_colonne_'+W+'.png'});
  await p.click('.mt-rail button:has-text("Mur")');await p.waitForTimeout(250);
}

// ══════════ L'assistant, suite ══════════
// ── Le plan du jour : l'équation du risque, ouverte par-dessus la salle ──
await calmer();
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('.mt-pj .mt-bt.or');await p.clock.runFor(700);await p.waitForTimeout(200);
const eq1=await p.evaluate(()=>{const e=document.getElementById('eq');return {on:!!e&&e.classList.contains('on'),z:e?+getComputedStyle(e).zIndex:0,zm:+getComputedStyle(document.getElementById('mt')).zIndex,vue:MTA.eqVue}});
ok(eq1.on&&eq1.z>eq1.zm&&eq1.vue,'« Poser mon équation » ouvre l’équation par-dessus la salle ('+eq1.z+' > '+eq1.zm+')');
await p.keyboard.press('Escape');await p.clock.runFor(1300);await p.waitForTimeout(150);
const eq2=await p.evaluate(()=>({eq:document.getElementById('eq').classList.contains('on'),mt:document.getElementById('mt').classList.contains('on'),vue:MTA.eqVue}));
ok(!eq2.eq&&eq2.mt&&!eq2.vue,'Échap ferme l’équation : retour dans la salle, qui relit le plan');
// Une équation posée ce matin (v3) : le feu, la taille, et compte par compte le clip, la branche à attendre (un conseil),
// l'amplitude, l'heure.
await p.evaluate(()=>{const d=getUserData(),k=todayISO();d.rituals=d.rituals||{};
  d.rituals[k]={v:3,posee:Date.parse('2026-10-14T06:12:00Z'),feu:'prudence',score:13,marche:'NQ',accs:['MT-ALPHA','MT-APEX'],eq:{heure:'Prime time · 15:30 → 17:30',branche:'Attends T2 → T3'},n:{},
    cpt:{'MT-ALPHA':{clipsize:{val:2,c:2},branche:{c:2},amplitude:{val:65,c:65}},'MT-APEX':{clipsize:{val:1,c:1},branche:{c:3},amplitude:{val:60,c:60}}}};
  ['briefing','comptes'].forEach(mtRendreBloc);document.getElementById('mt').scrollTop=0});
await p.clock.runFor(500);await p.waitForTimeout(100);
const pl=await p.evaluate(()=>({pj:document.querySelector('.mt-pj').textContent,cls:document.querySelector('.mt-pj').className,
  cpt:[...document.querySelectorAll('.mt-cpt')].map(a=>({n:a.querySelector('.mt-cpt-n b').textContent,p:(a.querySelector('.mt-cpt-plan')||{}).textContent||''}))}));
ok(/prudence/.test(pl.cls)&&/Prudence · Demi-taille/.test(pl.pj)&&/13\/20/.test(pl.pj)&&/posée à 08:12/.test(pl.pj)&&/clip 1 à 2 contrats/.test(pl.pj)&&/attends T2 → T3/.test(pl.pj)
  &&/amplitude ≥ 60 pts/.test(pl.pj)&&/Prime time · 15:30 → 17:30/.test(pl.pj),'le plan du jour dans le briefing : '+pl.pj);
const pa=pl.cpt.find(x=>/Alpha/.test(x.n)),pp=pl.cpt.find(x=>/Apex/.test(x.n)),pt=pl.cpt.find(x=>/TPT/.test(x.n));
ok(pa&&pp&&pt&&/Ton plan/.test(pa.p)&&/2 contrats max/.test(pa.p)&&/attends T2/.test(pa.p)&&/amplitude ≥ 65 pts/.test(pa.p)&&/1 contrat max/.test(pp.p)&&/attends T3/.test(pp.p)&&!pt.p,
  'compte par compte : '+(pa&&pa.p)+' | '+(pp&&pp.p)+' (TPT, hors de l’équation : rien)');
// La branche comme l'équation la dit : au-delà de T4, une journée au stop, et une fiche v2 (la branche choisie, le conseil s'il était plus tard).
const brs=await p.evaluate(()=>{const P={feu:'prudence'};return [mtPlanMots(P,{c:4,au:true}).join(' · '),mtPlanMots(P,{c:0}).join(' · '),
  mtPlanMots(P,{t:2,c:3}).join(' · '),mtPlanMots(P,{t:3,c:3}).join(' · '),mtPlanBrN({c:4,au:true}),mtPlanBrN({c:0})]});
ok(brs[0]==='attends T4 ou au-delà'&&brs[1]==='aucune entrée aujourd’hui'&&brs[2]==='branche T2 (conseil : attends T3)'&&brs[3]==='attends T3'&&brs[4]===5&&brs[5]===null,
  'la branche en mots : '+brs.slice(0,4).join(' | '));
await p.screenshot({path:S+'shots/mt_plan_'+W+'.png'});

// ── La pause anti-revanche ──
await p.click('.mt-act .mt-pause-b');await p.clock.runFor(400);await p.waitForTimeout(100);
let pz=await p.evaluate(()=>{const e=document.getElementById('mt-pause');return {vu:!e.hidden,n:(document.getElementById('mtp-n')||{}).textContent,ph:(document.getElementById('mtp-souffle')||{}).dataset.ph,
  t:(document.getElementById('mtp-ph')||{}).textContent,r:[...e.querySelectorAll('.mtp-r li')].map(l=>l.textContent),inerte:document.getElementById('mt-grille').inert,
  focus:!!document.activeElement&&document.activeElement.classList.contains('mtp-scene')}});
ok(pz.vu&&/^0?[45]:\d\d$/.test(pz.n)&&pz.ph==='in'&&pz.t==='Inspire'&&pz.inerte&&pz.focus,'la pause : 5 min, la respiration commence (« '+pz.t+' »), la salle derrière est inerte');
ok(pz.r.some(r=>/Pas de revenge trading/.test(r))&&pz.r.some(r=>/Ton plan : Prudence · demi-taille/.test(r)),'tes règles contre la revanche et ton plan : '+pz.r.join(' | '));
await p.clock.runFor(5200);await p.waitForTimeout(100);
pz=await p.evaluate(()=>({ph:document.getElementById('mtp-souffle').dataset.ph,t:document.getElementById('mtp-ph').textContent}));
ok(pz.ph==='out'&&pz.t==='Expire','5 s plus tard : expire');
// Un titre rouge pendant la pause : il attend la fin de la pause.
let tn=await p.evaluate(()=>Date.now());titres.push([tn-1000,'Fed Chair Powell to deliver unscheduled remarks at 16:00']);maintenant=tn;
await p.evaluate(()=>mtFil());await p.waitForTimeout(300);await p.clock.runFor(300);
f=await flash();
ok(!f.vu&&f.file===1,'un titre rouge arrivé pendant la pause attend');
await p.clock.runFor(900);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_pause_'+W+'.png'});
await p.click('#mt-pause .mtp-a .mt-bt:has-text("Terminer la pause")');await p.clock.runFor(400);await p.waitForTimeout(100);
const pzq=await p.evaluate(()=>{const o=document.querySelector('.jda-ov');return o?o.textContent:''});
ok(/Reprendre déjà/.test(pzq),'la finir plus tôt demande confirmation (fenêtre de l’app)');
await p.click('.jda-ov .jda-non');await p.clock.runFor(400);await p.waitForTimeout(100);
ok(await p.evaluate(()=>MTA.pause.on&&!document.getElementById('mt-pause').hidden),'« Continuer ma pause » : elle continue');
await p.clock.runFor(5*60e3);await p.waitForTimeout(100);
pz=await p.evaluate(()=>({t:document.getElementById('mtp-t').textContent,b:(document.querySelector('#mt-pause .mtp-a .mt-bt.or')||{}).textContent||''}));
ok(pz.t==='Pause terminée.'&&/Reprendre/.test(pz.b),'au bout du compte : « Pause terminée. », « Reprendre »');
await p.click('#mt-pause .mtp-a .mt-bt.or');await p.clock.runFor(700);await p.waitForTimeout(100);
await p.clock.runFor(600);await p.waitForTimeout(100);
f=await flash();
ok(await p.evaluate(()=>!MTA.pause.on&&document.getElementById('mt-pause').hidden&&!document.getElementById('mt-grille').inert)&&f.vu&&/Powell/.test(f.t),'la pause finie, la salle revient et le titre qui attendait passe');
await p.keyboard.press('Escape');await calmer();

// ── Les jalons de la séance et la lumière du moment ──
await p.clock.pauseAt(Date.parse('2026-10-14T13:25:10Z'));await p.clock.runFor(1100);await p.waitForTimeout(100);
let jt=await p.evaluate(()=>MTA.journal.map(j=>j.titre));
ok(jt.includes('Wall Street ouvre à 15:30'),'jalon, 5 min avant : « Wall Street ouvre à 15:30 »');
await p.clock.pauseAt(Date.parse('2026-10-14T13:30:05Z'));await p.clock.runFor(1100);await p.waitForTimeout(100);
jt=await p.evaluate(()=>MTA.journal.map(j=>j.titre));
const mo=await p.evaluate(()=>({m:document.getElementById('mt').dataset.moment,mo:document.querySelector('.mt-mo').textContent,cs:document.querySelector('.mt-bf-cs').textContent,
  avant:[...document.querySelectorAll('#mt-plan>.mt-b.avant')].map(b=>b.dataset.b).sort().join(','),balai:document.getElementById('mt-balai').classList.contains('go')}));
ok(jt.includes('Wall Street ouvre'),'jalon, à l’heure : « Wall Street ouvre »');
ok(mo.m==='ouverture'&&mo.mo==='Ouverture'&&/range d’ouverture/.test(mo.cs)&&mo.avant==='mouvement,niveaux'&&mo.balai,'la salle change avec le moment : '+mo.mo+' (« '+mo.cs+' »), un trait de lumière, mis en avant : '+mo.avant);
await p.clock.runFor(900);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_ouverture_'+W+'.png'});

// ── Les cassures de niveaux (cours différés d'environ 10 min) ──
cotes.cotes.NQ=cote(31380,30976);
await p.evaluate(()=>mtCotes());await p.waitForTimeout(300);await p.clock.runFor(300);
const jn=await p.evaluate(()=>MTA.journal.filter(j=>/^NQ passe/.test(j.titre)).map(j=>j.titre+' — '+j.texte));
ok(jn.some(t=>/NQ passe au-dessus du plus haut de la veille/.test(t)&&/PDH 31,369\.75/.test(t)&&/différé/.test(t)),'une cassure de niveau, cours différé dit : '+jn.join(' | '));
cotes.cotes.NQ=cote(31000,30976);

// ── L'heure de flat : 15, 5 et 1 min avant ──
await calmer();
const fj=[];
for(const iso of ['2026-10-14T20:05:10Z','2026-10-14T20:15:10Z','2026-10-14T20:19:10Z']){
  await p.clock.pauseAt(Date.parse(iso));await p.clock.runFor(1100);await p.waitForTimeout(100);
  fj.push(await p.evaluate(()=>{const j=MTA.journal.find(x=>/flat/i.test(x.titre));return j?{t:j.titre,x:j.texte,ton:j.ton}:null}));
}
ok(fj[0]&&/^Flat à 22:20 · dans 15 min$/.test(fj[0].t)&&/Alpha Zero 50K : la firme veut que tu sois à plat à 22:20/.test(fj[0].x)&&!fj[0].ton,'15 min avant le flat d’Alpha : '+(fj[0]&&fj[0].t+' — '+fj[0].x));
ok(fj[1]&&/^Flat à 22:20 · dans 5 min$/.test(fj[1].t)&&fj[1].ton==='ambre','5 min avant : en ambre');
ok(fj[2]&&/^Mets-toi à plat · flat à 22:20$/.test(fj[2].t)&&fj[2].ton==='rouge','1 min avant : en rouge, « Mets-toi à plat »');
const blf=await p.evaluate(()=>{const b=[...document.querySelectorAll('#mt-bulles .mt-bl.rouge')].find(x=>/Mets-toi à plat/.test(x.textContent));return b?(b.querySelector('[data-mt-chrono]')||{}).textContent||'':null});
ok(blf&&/^00:[45]\d$/.test(blf),'la bulle rouge compte jusqu’au flat ('+blf+')');
await p.clock.runFor(800);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_flat_'+W+'.png'});

// ── Le journal du jour ──
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('#mt-x-briefing .mt-jr-b');await p.clock.runFor(500);await p.waitForTimeout(100);
const jr=await p.evaluate(()=>({n:document.querySelectorAll('#mt-jr li').length,t:[...document.querySelectorAll('#mt-jr li b')].map(b=>b.textContent),pil:document.querySelector('#mt-x-briefing .mt-jr-b').getAttribute('aria-expanded')}));
ok(jr.n>=9&&jr.pil==='true'&&['CPI et 2 autres à 14:30','À plat maintenant · Alpha Zero 50K','Pause de 5 min','Wall Street ouvre à 15:30','Wall Street ouvre','Flat à 22:20 · dans 15 min','Mets-toi à plat · flat à 22:20'].every(x=>jr.t.includes(x))
  &&jr.t.some(x=>/^NQ passe au-dessus/.test(x)),'le journal du jour : '+jr.n+' alertes ('+jr.t.slice(0,5).join(' · ')+'…)');
await p.screenshot({path:S+'shots/mt_journal_'+W+'.png'});
await p.click('#mt-jr li button >> nth=0');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!document.querySelector('#mt-plan>.mt-b.mt-eclaire')),'une alerte du journal mène à son bloc');
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.keyboard.press('Escape');await p.waitForTimeout(100);
ok(await p.evaluate(()=>!MTA.jrOuv&&document.getElementById('mt').classList.contains('on')),'Échap replie le journal, la salle reste ouverte');

// ── Fermer à la main : le compte à rebours ne revient pas ──
await calmer();
await p.clock.pauseAt(Date.parse('2026-10-15T12:29:40Z'));await p.clock.runFor(1100);await p.waitForTimeout(100);
k=await cine();
ok(k.vu&&/PPI m\/m/.test(k.nom),'le lendemain, 20 s avant le PPI : le compte à rebours ('+k.n+' s)');
await p.keyboard.press('Escape');await p.clock.runFor(1000);await p.waitForTimeout(100);
k=await cine();
ok(!k.vu&&!k.inerte&&(await p.evaluate(()=>Object.values(MTA.faits))).includes('echap'),'Échap le ferme, la salle répond');
await p.clock.runFor(4000);
k=await cine();
ok(!k.vu,'fermé à la main, il ne revient pas pour cette annonce');

// ── Personnaliser : essayer, régler ──
await calmer();
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('.mt-act .mt-perso-b');await p.waitForTimeout(150);
const as0=await p.evaluate(()=>({n:document.querySelectorAll('#mt-edit .mt-as').length,sw:[...document.querySelectorAll('#mt-edit .mt-as .mt-sw')].map(s=>s.getAttribute('aria-checked')),
  rails:[...document.querySelectorAll('#mt-edit .mt-as [role="radiogroup"]')].map(r=>r.getAttribute('aria-label')+'='+(r.querySelector('[aria-checked="true"]')||{}).textContent)}));
ok(as0.n===7&&as0.sw.length===5&&as0.sw.every(x=>x==='true')&&as0.rails.join('|')==='Délai avant l’annonce=30 s|Durée d’affichage=8 s|Durée de la pause=5 min','Personnaliser → Ton assistant : '+as0.rails.join(' · '));
await p.screenshot({path:S+'shots/mt_assistant_'+W+'.png'});
await p.click('#mt-edit .mt-as-b .mt-bt:has-text("Le compte à rebours")');await p.clock.runFor(1000);await p.waitForTimeout(100);
k=await cine();
ok(k.vu&&k.essai&&+k.n<=10&&+k.n>=8,'« Essayer » : un compte à rebours de 10 s marqué « Essai » ('+k.n+')');
await p.mouse.click(Math.round(W/2),H-12);await p.clock.runFor(1000);await p.waitForTimeout(100);
k=await cine();
ok(!k.vu,'un clic le ferme');
await p.click('#mt-edit .mt-as-b .mt-bt:has-text("Un titre important")');await p.clock.runFor(600);await p.waitForTimeout(100);
f=await flash();
ok(f.vu&&f.lbl==='Essai','« Essayer » : un titre en grand marqué « Essai »');
await p.click('#mt-flash .mtf-p .mtf-t');await p.clock.runFor(900);await p.waitForTimeout(100);
f=await flash();
ok(!f.vu,'un clic le ferme');
await p.click('#mt-edit .mt-sw:has-text("Compte à rebours plein écran")');
await p.click('#mt-edit [role="radiogroup"][aria-label="Délai avant l’annonce"] button:has-text("45 s")');
const rg=await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).as);
ok(rg.cine===false&&rg.delai===45,'les réglages de l’assistant sont gardés (compte à rebours coupé, délai 45 s)');
await p.click('#mt-edit .mt-sw:has-text("Compte à rebours plein écran")');
await p.click('#mt-edit [role="radiogroup"][aria-label="Délai avant l’annonce"] button:has-text("30 s")');
// Mouvement réduit : le compte à rebours garde ses informations, sans animation, et se ferme sur-le-champ.
const rm=await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');mtEssaiCine();const e=document.getElementById('mt-cine');
  return {entre:e.classList.contains('entre'),anim:getComputedStyle(e.querySelector('.mtc-voile')).animationName,balai:getComputedStyle(e.querySelector('.mtc-balai')).display,
    n:document.getElementById('mtc-n').textContent,nom:e.querySelector('.mtc-nom').textContent}});
await p.keyboard.press('Escape');
const rm2=await p.evaluate(()=>{const o={vu:!document.getElementById('mt-cine').hidden};document.documentElement.classList.remove('v2-calme');return o});
ok(!rm.entre&&rm.anim==='none'&&rm.balai==='none'&&rm.n==='10'&&/CPI m\/m/.test(rm.nom)&&!rm2.vu,'mouvement réduit : le compte à rebours garde ses informations, sans animation, et se ferme sur-le-champ');
await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(150);

// ── Rien ne déborde, plaques ouvertes (compte à rebours, titre, pause, bulles) ; au doigt, des cibles de 40 px ──
const horsEcran=()=>p.evaluate(()=>{const vw=innerWidth,out=[],st=document.createElement('style');
  st.textContent='#mt *,#mt *::before,#mt *::after{animation:none!important;transition:none!important}';document.head.appendChild(st);document.body.offsetWidth;
  document.querySelectorAll('#mt-cine *,#mt-flash *,#mt-pause *,#mt-bulles *').forEach(e=>{if(e.closest('svg,[aria-hidden="true"]'))return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;
    if(r.right>vw+1||r.left<-1)out.push((typeof e.className==='string'&&e.className||e.tagName)+' ['+Math.round(r.left)+'→'+Math.round(r.right)+']')});
  st.remove();const m=document.getElementById('mt');return {out:[...new Set(out)].slice(0,6),hx:m.scrollWidth>m.clientWidth+1}});
const petites=sel=>p.evaluate(sel=>{const st=document.createElement('style');st.textContent='#mt *,#mt *::before,#mt *::after{animation:none!important;transition:none!important}';document.head.appendChild(st);document.body.offsetWidth;
  const o=[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return {c:e.className,w:Math.round(r.width),h:Math.round(r.height)}}).filter(x=>x.w<40||x.h<40);st.remove();return o},sel);
await p.evaluate(()=>mtEssaiCine());await p.clock.runFor(1500);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_cine_essai_'+W+'.png'});
let hd=await horsEcran(),pc=mobile?await petites('#mt-cine .mtc-x'):[];
await p.keyboard.press('Escape');await p.clock.runFor(1000);
ok(!hd.out.length&&!hd.hx&&!pc.length,'le compte à rebours tient dans l’écran'+(hd.out.length?' : '+hd.out.join(', '):'')+(pc.length?' · cibles : '+JSON.stringify(pc):''));
await p.evaluate(()=>mtEssaiFlash());await p.clock.runFor(1200);await p.waitForTimeout(100);
hd=await horsEcran();pc=mobile?await petites('#mt-flash .mtf-x'):[];
await p.keyboard.press('Escape');await p.clock.runFor(900);
ok(!hd.out.length&&!hd.hx&&!pc.length,'le titre en grand tient dans l’écran'+(hd.out.length?' : '+hd.out.join(', '):'')+(pc.length?' · cibles : '+JSON.stringify(pc):''));
await p.click('.mt-act .mt-pause-b');await p.clock.runFor(1200);await p.waitForTimeout(100);
hd=await horsEcran();pc=mobile?await petites('#mt-pause .mtp-a .mt-bt'):[];
await p.evaluate(()=>mtPauseFermer(true));await p.clock.runFor(700);
ok(!hd.out.length&&!hd.hx&&!pc.length,'la pause tient dans l’écran'+(hd.out.length?' : '+hd.out.join(', '):'')+(pc.length?' · cibles : '+JSON.stringify(pc):''));
await p.evaluate(()=>['un','deux','trois'].forEach((x,i)=>mtAlerter({cle:'essai-bulle-'+x,b:['chrono','comptes','niveaux'][i],ton:['','ambre','rouge'][i],titre:'Une alerte '+x,texte:'Une phrase d’explication assez longue pour passer sur deux lignes dans la bulle.'})));
await p.clock.runFor(1200);await p.waitForTimeout(100);
await p.screenshot({path:S+'shots/mt_bulles_'+W+'.png'});
hd=await horsEcran();pc=mobile?await petites('#mt-bulles .mt-bl-x,#mt-bulles .mt-bl-c'):[];
const nbl=(await bulles()).length;
ok(!hd.out.length&&!hd.hx&&!pc.length&&nbl===(W<=520?1:W<=860?2:3),'les bulles tiennent dans l’écran ('+nbl+' à la fois)'+(hd.out.length?' : '+hd.out.join(', '):'')+(pc.length?' · cibles : '+JSON.stringify(pc):''));
await calmer();
// La fin d'origine laisse de nouveau le temps s'écouler.
await p.clock.resume();

// ── Rien ne déborde, aucun texte coupé n'importe comment ──
const deb=await p.evaluate(()=>{const m=document.getElementById('mt'),out=[];
  m.querySelectorAll('.mt-b *').forEach(e=>{const r=e.getBoundingClientRect(),b=e.closest('.mt-b').getBoundingClientRect();if(r.width&&(r.right>b.right+1||r.left<b.left-1)&&!e.closest('.mt-fil,.mt-tk-rail,.mt-carte'))out.push(e.className||e.tagName)});
  return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1}});
ok(!deb.out.length&&!deb.hx,'rien ne déborde des blocs'+(deb.out.length?' : '+deb.out.join(', '):''));
const debB=await p.evaluate(()=>{const pl=document.getElementById('mt-plan').getBoundingClientRect();return [...document.querySelectorAll('#mt-plan>.mt-b')].filter(b=>{const r=b.getBoundingClientRect();return r.left<pl.left-1||r.right>pl.right+1||r.right>innerWidth}).map(b=>b.dataset.b)});
ok(!debB.length,'aucun bloc ne sort de la grille ni de l’écran'+(debB.length?' : '+debB.join(', '):''));
if(mobile){
  const cib=await p.evaluate(()=>[...document.querySelectorAll('#mt .mt-bt,#mt .mt-pil.bt,#mt .mt-rail.petit button,#mt .mt-it,#mt .mt-bf-l,#mt .mt-b-x .mt-lien,#mt .mt-jr li>button,#mt .mt-sw')].filter(e=>e.getClientRects().length)
    .map(e=>({c:e.className.split(' ').slice(0,2).join('.'),h:Math.round(e.getBoundingClientRect().height),w:Math.round(e.getBoundingClientRect().width)})).filter(x=>x.h<40||x.w<40));
  ok(!cib.length,'au doigt, toutes les cibles font au moins 40 px'+(cib.length?' : '+cib.slice(0,6).map(x=>x.c+' '+x.w+'×'+x.h).join(', '):''));
}
// Mouvement réduit : la ligne du briefing mène au bloc sans glisser, l'éclat reste fixe.
const calme=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');mtRendreBloc('briefing');document.getElementById('mt').scrollTop=0;
  const l=document.querySelector('button.mt-bf-l');if(!l)return null;const b=l.dataset.vers;l.click();await new Promise(r=>setTimeout(r,60));
  const l2=document.querySelector('button.mt-bf-l[data-vers="'+b+'"]')||l;
  const e=document.getElementById('mt-b-'+b),a=getComputedStyle(e,'::after'),o={b,ecl:e.classList.contains('mt-eclaire'),op:a.opacity,anim:a.animationName,tr:getComputedStyle(l2).transitionDuration};
  document.documentElement.classList.remove('v2-calme');return o});
ok(calme&&calme.ecl&&calme.op==='1'&&calme.anim==='none'&&/^0s/.test(calme.tr),'mouvement réduit : le bloc visé s’allume sans animation ('+JSON.stringify(calme)+')');

// Captures de chaque bloc et de toute la salle (hauteur dépliée)
for(const b of ['briefing','chrono','comptes','discipline','fil','niveaux','mouvement','lourds','carte']){
  await p.evaluate(b=>document.querySelector('.mt-b-'+b).scrollIntoView({block:'start'}),b);await p.waitForTimeout(60);
  const r=await p.evaluate(b=>{const e=document.querySelector('.mt-b-'+b).getBoundingClientRect();return {x:e.x,y:Math.max(0,e.y),width:e.width,height:Math.min(e.height,innerHeight-Math.max(0,e.y))}},b);
  if(r.height>20)await p.screenshot({path:S+'shots/mt_'+b+'_'+W+'.png',clip:r});
}
await p.evaluate(()=>document.getElementById('mt').scrollTop=0);

// ── Une fenêtre de l'app par-dessus : Échap la ferme elle, pas la salle ──
await p.evaluate(()=>{window.__r=jdConfirmer({titre:'Une question',texte:'Par-dessus le Mode Trading.'})});await p.clock.runFor(300);await p.waitForTimeout(100);
const dz=await p.evaluate(()=>{const o=document.querySelector('.jda-ov');return o&&+getComputedStyle(o).zIndex>+getComputedStyle(document.getElementById('mt')).zIndex});
await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(100);
const dz2=await p.evaluate(()=>({mt:document.getElementById('mt').classList.contains('on'),jda:!!document.querySelector('.jda-ov')}));
ok(dz&&dz2.mt&&!dz2.jda,'une fenêtre de l’app passe au-dessus, Échap la ferme sans quitter la salle');
// ── Échap ferme, le titre revient ──
await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(100);
const fe=await p.evaluate(()=>({on:document.getElementById('mt').classList.contains('on'),titre:document.title,cls:document.documentElement.className,scroll:getComputedStyle(document.body).overflow}));
ok(!fe.on&&!/⏱/.test(fe.titre)&&!/mt-/.test(fe.cls),'Échap ferme la salle, le titre revient');

// ── En production (sans essai), pas de bouton ──
const prod=await p.evaluate(()=>{const b=document.getElementById('mt-lance');return {vu:!b.hidden&&b.getClientRects().length>0,txt:b.textContent.trim()}});
ok(prod.vu&&prod.txt==='Mode Trading','le bouton est visible pour tous, sans sous-titre : « '+prod.txt+' »');

// ── Le menu : « Mode Trading » à la place de « Macroéconomie » ──
const menu=await p.evaluate(()=>{const n=document.querySelector('.nav-item[data-view="trading"]');
  return {txt:n?n.textContent.trim():'',ico:!!(n&&n.querySelector('svg')),macro:[...document.querySelectorAll('.nav-item')].some(x=>/Macro/.test(x.textContent))}});
ok(menu.txt==='Mode Trading'&&menu.ico&&!menu.macro,'le menu propose « Mode Trading » (icône écran), plus « Macroéconomie »');
if(W<860){await p.evaluate(()=>toggleSidebar());await p.waitForTimeout(400)}
await p.evaluate(()=>document.querySelector('.nav-item[data-view="trading"]').scrollIntoView({block:'center'}));
await p.click('.nav-item[data-view="trading"]');await p.waitForTimeout(400);await p.clock.runFor(1500);
ok(await p.evaluate(()=>document.getElementById('mt').classList.contains('on')&&!document.getElementById('sidebar').classList.contains('open')),'un clic dans le menu ouvre la salle (menu refermé)');
await p.keyboard.press('Escape');await p.clock.runFor(400);await p.waitForTimeout(100);

ok(!natives.length,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
