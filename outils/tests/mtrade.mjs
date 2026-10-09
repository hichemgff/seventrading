// Le Mode Trading : bouton du bandeau, salle plein écran, chrono des news (proche, imminent,
// le chiffre qui tombe), règle news des firmes, comptes en séance, discipline cochée, fil,
// niveaux, mouvement attendu, poids lourds, Personnaliser, formats Mur / Colonne, Échap.
//   node mtrade.mjs [1440 900]      (et 390 844 pour mobile)
// Les fonctions Vercel (api/fil, api/agenda, api/marche) sont simulées ; l'heure est figée
// au mercredi 14 octobre 2026, 14:26 à Paris, quatre minutes avant un CPI.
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
const fil=()=>({t:maintenant,titres:titres.filter(x=>x[0]<=maintenant).map(([d,t],i)=>({id:'f'+i,t,d,l:'https://www.financialjuice.com/News/'+i}))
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
  localStorage.removeItem('jd-mt');
  localStorage.setItem('jd-mt',JSON.stringify({comptes:['MT-ALPHA','MT-APEX','MT-TPT']}));
});
await p.clock.install({time:T0});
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

// ── Imminent (≤ 1 min) ──
maintenant=T0+3.5*60e3;await p.clock.runFor(3.5*60e3);await p.waitForTimeout(150);
c=await p.evaluate(()=>({cls:document.querySelector('.mt-ch').className,a1:document.documentElement.classList.contains('mt-alerte-1'),a5:document.documentElement.classList.contains('mt-alerte-5'),n:document.querySelector('.mt-ch-n').textContent}));
ok(/imminent/.test(c.cls)&&c.a1&&!c.a5,'à 30 secondes : cadre rouge ('+c.n+')');
await p.screenshot({path:S+'shots/mt_imminent_'+W+'.png'});

// ── C'est tombé : le chiffre lu dans le fil ──
maintenant=cpi+45000;await p.clock.runFor(75e3);await p.evaluate(()=>mtFil());await p.waitForTimeout(250);
c=await p.evaluate(()=>({cls:document.querySelector('.mt-ch').className,res:[...document.querySelectorAll('.mt-res')].map(r=>r.textContent),
  a:document.documentElement.classList.contains('mt-alerte-1')||document.documentElement.classList.contains('mt-alerte-5'),
  ag:[...document.querySelectorAll('.mt-b-chrono .mt-ag:not(.suite) li.passe .mt-ag-r')].map(e=>e.textContent),neuf:document.querySelectorAll('.mt-fil li.recent').length}));
ok(/tombe/.test(c.cls)&&!c.a,'c’est tombé : plus d’alerte');
ok(c.res.length===3&&/0\.4%/.test(c.res[0])&&/Au-dessus des attentes/.test(c.res[0])&&/Conforme/.test(c.res[1])&&/2\.8%/.test(c.res[2])&&/En dessous/.test(c.res[2]),'les trois chiffres : '+c.res.join(' | '));
ok(c.ag.length===3,'les annonces passées du jour montrent leur chiffre');
ok(c.neuf>=1,'les nouveaux titres du fil s’allument ('+c.neuf+')');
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
const f1=await p.evaluate(()=>({n:document.querySelectorAll('.mt-fil li').length,imp:document.querySelectorAll('.mt-fil li.imp').length,d:document.querySelectorAll('.mt-tag-d').length}));
ok(f1.n<f0&&f1.n===f1.imp&&f1.d===3,'filtre « Important » : '+f1.n+' sur '+f0+' (dont 3 données US)');
await p.click('.mt-b-fil .mt-rail button:has-text("Mes mots")');await p.waitForTimeout(100);
await p.fill('#mt-mot','yuan');await p.press('#mt-mot','Enter');await p.waitForTimeout(100);
const f2=await p.evaluate(()=>({n:document.querySelectorAll('.mt-fil li').length,m:document.querySelectorAll('.mt-fil mark').length,mots:JSON.parse(localStorage.getItem('jd-mt')).mots}));
ok(f2.n===1&&f2.m===1&&f2.mots[0]==='yuan','« Mes mots » : le titre ressort en or, le mot est gardé');
await p.click('.mt-b-fil .mt-rail button:has-text("Tout")');

// ── Niveaux, mouvement attendu, poids lourds, briefing ──
const nv=await p.evaluate(()=>({nq:[...document.querySelectorAll('.mt-niv')[0].querySelectorAll('li')].map(l=>l.querySelector('code').textContent),
  prix:document.querySelector('.mt-niv li.prix b').textContent,dif:(document.querySelector('#mt-x-niveaux .mt-pil')||{}).textContent||'',
  mv:[...document.querySelectorAll('.mt-mv-h em')].map(e=>e.childNodes[0].textContent),mvp:document.querySelector('.mt-mv p').textContent,
  ld:document.querySelectorAll('.mt-lds li').length,res:[...document.querySelectorAll('.mt-res-c')].map(e=>e.textContent),proche:document.querySelectorAll('.mt-res-c.proche').length,
  bf:document.querySelector('.mt-bf-ph').textContent,bfl:document.querySelectorAll('.mt-bf-l').length}));
ok(nv.nq.join(',')==='PDH,ONH,Prix,PDC,ONL,PDL'&&nv.prix==='31,000.00','l’échelle des niveaux NQ : '+nv.nq.join(' › '));
ok(/Différé ~1\d min/.test(nv.dif),'le retard des cours est dit : '+nv.dif);
ok(nv.mv[0]==='±429 pts'&&/\+24 pts/.test(nv.mvp)&&/6 %/.test(nv.mvp),'mouvement attendu NQ : '+nv.mv[0]+' — '+nv.mvp);
ok(nv.ld===8&&nv.proche===1&&nv.res.some(r=>/demain soir/.test(r)),'poids lourds : 8, Nvidia publie demain : '+nv.res.join(' · '));
ok(/3 annonces à fort impact/.test(nv.bf)&&/±429 pts/.test(nv.bf)&&nv.bfl===6,'le briefing : '+nv.bf);

// ── Personnaliser ──
await p.click('.mt-act .mt-bt:has(svg) >> nth=0');await p.waitForTimeout(150);
const e0=await p.evaluate(()=>({ed:document.getElementById('mt').classList.contains('edition'),ebs:document.querySelectorAll('.mt-ebs').length,panneau:!document.getElementById('mt-edit').hidden}));
ok(e0.ed&&e0.ebs===9&&e0.panneau,'Personnaliser : flèches sur chaque bloc');
await p.click('.mt-b-briefing .mt-eb[aria-label="Masquer ce bloc"]');await p.waitForTimeout(100);
await p.click('.mt-b-fil .mt-eb[aria-label="Vers la colonne de gauche"]');await p.waitForTimeout(100);
const e1=await p.evaluate(()=>{const P=JSON.parse(localStorage.getItem('jd-mt'));return {caches:P.mur.caches,c1:P.mur.cols[1],cache:document.querySelector('.mt-b-briefing').classList.contains('cache')}});
ok(e1.caches.includes('briefing')&&e1.c1[0]==='fil'&&e1.cache,'masquer et déplacer : gardé ('+e1.c1.join(', ')+')');
await p.screenshot({path:S+'shots/mt_edition_'+W+'.png'});
await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(100);
const e2=await p.evaluate(()=>({n:document.querySelectorAll('.mt-b').length,br:!!document.querySelector('.mt-b-briefing')}));
ok(e2.n===8&&!e2.br,'Terminé : le bloc masqué disparaît');
await p.click('.mt-act .mt-bt:has(svg) >> nth=0');await p.click('#mt-edit .mt-bt:has-text("Rétablir")');await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(100);
ok(await p.evaluate(()=>document.querySelectorAll('.mt-b').length===9),'Rétablir : la disposition d’origine revient');

// ── Colonne ──
if(!mobile){
  await p.click('.mt-rail button:has-text("Colonne")');await p.waitForTimeout(200);
  const co=await p.evaluate(()=>{const g=document.getElementById('mt-grille').getBoundingClientRect();return {w:Math.round(g.width),n:document.querySelectorAll('.mt-b').length,cols:document.querySelectorAll('.mt-col').length,f:JSON.parse(localStorage.getItem('jd-mt')).format}});
  ok(co.cols===1&&co.w<=560&&co.n===7&&co.f==='colonne','format Colonne : une colonne de '+co.w+' px, '+co.n+' blocs');
  await p.screenshot({path:S+'shots/mt_colonne_'+W+'.png'});
  await p.click('.mt-rail button:has-text("Mur")');await p.waitForTimeout(150);
}

// ── Rien ne déborde, aucun texte coupé n'importe comment ──
const deb=await p.evaluate(()=>{const m=document.getElementById('mt'),out=[];
  m.querySelectorAll('.mt-b *').forEach(e=>{const r=e.getBoundingClientRect(),b=e.closest('.mt-b').getBoundingClientRect();if(r.width&&(r.right>b.right+1||r.left<b.left-1)&&!e.closest('.mt-fil,.mt-tk-rail,.mt-carte'))out.push(e.className||e.tagName)});
  return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1}});
ok(!deb.out.length&&!deb.hx,'rien ne déborde des blocs'+(deb.out.length?' : '+deb.out.join(', '):''));

// Captures de chaque bloc et de toute la salle (hauteur dépliée)
for(const b of ['briefing','chrono','comptes','discipline','fil','niveaux','mouvement','lourds']){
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

ok(!natives.length,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
