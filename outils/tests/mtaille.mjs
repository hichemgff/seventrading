// Le Mode Trading : le contenu suit la taille du bloc (demande de l'utilisateur, 14 octobre 2026 : « quand on agrandit ou
// réduit une section, il faudrait adapter le contenu à l'intérieur »). Un bloc posé à la main devient un conteneur à deux
// dimensions : agrandi, l'élément principal prend la place libre (le compte à rebours grossit, le calendrier, l'échelle des
// niveaux, les jauges du mouvement, les lignes des poids lourds et du briefing, la trajectoire de la Fed, les graphiques et la
// carte s'étirent) ; réduit, les détails partent avant que le contenu ne défile (l'essentiel reste toujours en vue) ; large,
// les mises en page passent en paysage ou sur deux colonnes. Un vrai geste (le coin d'un bloc tiré à la souris) : le contenu
// suit pendant et après, un graphique agrandi puis réduit ne reste jamais coincé à sa grande taille, double-clic = de nouveau
// à la hauteur du contenu. Un bloc qui suit son contenu reste un conteneur en largeur seulement ; en pile, rien ne change.
//   node mtaille.mjs [1440 1000]      (et 390 844 : la pile)
import {ouvrir,empireGros,S} from './base.mjs';
import {api,apiBib} from './mtdonnees.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||1000),mobile=W<860;
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const fed=await api('taux.js',{q:'fed'}),ob=await api('taux.js',{q:'oblig'}),TX=ob.corps&&ob.corps.taux||{};
const decal=Date.parse('2026-10-14T12:15:00Z')-Math.max(...Object.values(TX).map(t=>t.maj));
Object.values(TX).forEach(t=>{t.maj+=decal;t.s=t.s.map(x=>[x[0]+decal,x[1]]);if(t.s5)t.s5=t.s5.map(x=>[x[0]+decal,x[1]]);t.jour='2026-10-14'});
const histo1=await apiBib('taux.js',{q:'histo',p:'1A'}),histo5=await apiBib('taux.js',{q:'histo',p:'5A'});
const {p,errs,fin}=await ouvrir(8711,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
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
],
// Le reste du calendrier (impact faible, autres devises) et la semaine couverte, comme api/agenda les donne.
faibles:[
  evt('NFIB Small Business Index','2026-10-13T10:00:00Z','Low','98.1','98.7'),
  evt('FOMC Member Bowman Speaks','2026-10-14T09:40:00Z','Low'),
  evt('Beige Book','2026-10-14T18:00:00Z','Low'),
  evt('Empire State Manufacturing Index','2026-10-15T12:30:00Z','Low','12.1','7.6'),
  {id:'gbp',titre:'MPC Member Mann Speaks',pays:'GBP',ts:Date.parse('2026-10-14T11:50:00Z'),impact:'Low',prevu:'',prec:''},
  {id:'aud',titre:'Employment Change',pays:'AUD',ts:Date.parse('2026-10-15T00:30:00Z'),impact:'Low',prevu:'19.6K',prec:'39.5K'}
],sem:[{de:'2026-10-11',a:'2026-10-17'}]};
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
// ?fr=1 : chaque titre arrive avec sa traduction simulée (« FR · … ») ; filTrKo = le service de traduction ne répond pas.
let filTrKo=false;
const fil=(fr)=>Object.assign({t:maintenant,rg:true,titres:titres.map(([d,t],i)=>Object.assign({id:'f'+i,t,d,l:'https://www.financialjuice.com/News/'+i},ROUGES.test(t)?{r:1}:{},fr&&!filTrKo?{f:'FR · '+t}:{})).filter(x=>x.d<=maintenant)
  .sort((a,b)=>b.d-a.d)},fr?{tr:filTrKo?0:1}:{});
const sp=(a,b,n=24)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)+Math.sin(i)*(b-a)*.15).toFixed(2));
const cote=(p,pc)=>({p,pc,pct:(p-pc)/pc*100,s:sp(pc,p)});
const cotes={t:T0,cotes:{NQ:cote(31000,30976),ES:cote(7828.5,7817.25),YM:cote(47120,47010),RTY:cote(2611.4,2598.2),VIX:cote(16.2,16.9),VXN:cote(21.98,21),
  DXY:cote(98.42,98.6),US10Y:cote(5.231,5.277),GC:cote(4102.5,4088),CL:cote(61.2,62.05),BTC:cote(81704,80950),
  NVDA:cote(236.1,231.4),AAPL:cote(251.3,252.8),MSFT:cote(531.2,528.4),AMZN:cote(229.9,226.1),META:cote(745.2,739.9),GOOGL:cote(244.7,246.2),AVGO:cote(352.4,341.7),TSLA:cote(446.8,452.3)}};
const niveaux={t:T0,niveaux:{
  NQ:{jour:'2026-10-14',prix:31000,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-13',h:31369.75,b:30792,o:31234,c:30976},nuit:{h:31072.5,b:30953},ouverture:null,seance:null,ib:null},
  ES:{jour:'2026-10-14',prix:7828.5,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-13',h:7850,b:7783,o:7827.25,c:7817.25},nuit:{h:7830.5,b:7817},ouverture:null,seance:null,ib:null}}};
let direct=null;   // le direct estimé (api/marche q=direct) : rien tant que la section qui l'essaie ne le pose pas
const resultats={t:T0,resultats:[{sym:'NVDA',date:'2026-10-15',quand:'apres'},{sym:'TSLA',date:'2026-10-21',quand:'apres'}]};
const memo={};
await p.route(/\/api\/(fil|agenda|marche|taux|serie|macro)/,async rt=>{
  const u=new URL(rt.request().url()),q=Object.fromEntries(u.searchParams),f=u.pathname.split('/').pop();
  const json=b=>rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(b)});
  if(f==='fil')return json(fil(q.fr==='1'));
  if(f==='agenda')return json(agenda);
  if(f==='taux'&&q.q==='fed')return json(fed.corps);
  if(f==='taux'&&q.q==='oblig')return json(ob.corps);
  if(f==='taux'&&q.q==='histo')return json(q.p==='5A'?histo5.corps:histo1.corps);
  if(f==='marche'&&(q.q==='cotes'||!q.q))return json(cotes);
  if(f==='marche'&&q.q==='niveaux')return json(niveaux);
  if(f==='marche'&&q.q==='resultats')return json(resultats);
  if(f==='marche'&&q.q==='direct')return json({t:maintenant});
  const k=u.pathname+u.search;
  if(!memo[k]){const R=await apiBib(f+'.js',q);memo[k]={status:R.st,body:JSON.stringify(R.corps||{})}}
  rt.fulfill({status:memo[k].status,contentType:'application/json',body:memo[k].body});
});
await p.route(/tradingview/,r=>r.abort());
await p.route(/\/api\/explique/,r=>r.fulfill({status:200,contentType:'application/json',body:'{"ia":false,"raison":"cle"}'}));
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
  // Un deuxième Apex, linké au premier (tradé ensemble) : hors de la séance au départ, il y entre pour les menus déroulants.
  d.accounts['MT-APEX2']={propFirm:'Apex Trader Funding',displayName:'Apex EOD 50K #2',size:50000,phase:'challenge',state:'active',ddType:'eod',drawdown:2000,dailyLoss:800,clipSize:6,
    cpf:{f:'apex',p:'eod',t:50000,type:'eval'},challenge:{target:3000,days:[j(6,640),j(7,-1650)]},funded:{target:250,days:[]},createdAt:'2026-10-01T09:00:00Z'};
  d.liens=[{id:'apex',nom:'Les Apex',comptes:['MT-APEX','MT-APEX2']}];
  const R=riskData();
  R.regles=[{id:'r1',label:'Équation du risque remplie',desc:'Risque par trade et stop du jour écrits avant la séance.',accounts:[],jours:[]},
    {id:'r2',label:'Pas de revenge trading',desc:'Après une perte, je respire avant le trade suivant.',accounts:[],jours:[]},
    {id:'r3',label:'Trader uniquement de 15:30 à 17:30',desc:'',accounts:[],jours:[]},
    {id:'r4',label:'Pas de trade 2 minutes autour des news',desc:'',accounts:['MT-ALPHA'],jours:[]},
    {id:'r5',label:'Règle du week-end',desc:'',accounts:[],jours:[6,0]}];
  R.comptes['MT-APEX']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  R.comptes['MT-APEX2']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  // Ta stratégie de l'équation : « je coupe autour » des annonces fortes.
  d.eqProfil={v:1,marche:'NQ',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'coupe'};
  localStorage.removeItem('jd-mt');
  localStorage.setItem('jd-mt',JSON.stringify({comptes:['MT-ALPHA','MT-APEX','MT-TPT']}));
});
await p.clock.install({time:T0});
const attendre=async(f,a,ms)=>{try{await p.waitForFunction(f,a,{timeout:ms||6000,polling:100});return true}catch(_){return false}};
const tic=async(ms)=>{await p.clock.runFor(ms||1200);await p.waitForTimeout(350);await p.clock.runFor(300)};
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(800);
await p.click('#mt-lance');await p.waitForTimeout(400);await p.clock.runFor(1500);
await p.evaluate(()=>{MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true)});
await tic(3000);

// Ce qu'on mesure d'un bloc : sa boîte, son contenu (place libre en bas, débordements), et des éléments — pour chaque sélecteur,
// la liste de ce qu'il trouve (S[i]) : vu, position dans le bloc, taille, police, entièrement dans la partie visible du contenu.
const mes=(b,...sels)=>p.evaluate(([b,sels])=>{
  const el=document.getElementById('mt-b-'+b);if(!el)return null;
  const c=el.querySelector('.mt-b-c'),r=el.getBoundingClientRect(),rc=c.getBoundingClientRect(),cs=getComputedStyle(c);
  const vis=x=>{if(!x)return false;const s=getComputedStyle(x);return s.display!=='none'&&s.visibility!=='hidden'&&x.getClientRects().length>0};
  const enf=[...c.children].filter(vis),bas=enf.length?Math.max(...enf.map(x=>x.getBoundingClientRect().bottom)):rc.top;
  const de=x=>{if(!vis(x))return {vu:false};const q=x.getBoundingClientRect();
    return {vu:true,x:Math.round(q.left-r.left),y:Math.round(q.top-rc.top),w:Math.round(q.width),h:Math.round(q.height),fs:parseFloat(getComputedStyle(x).fontSize),
      dans:q.height>0&&q.top>=rc.top-1&&q.bottom<=rc.top+c.clientHeight+1&&q.left>=r.left-1&&q.right<=r.right+1}};
  const h=el.querySelector('.mt-b-h').getBoundingClientRect(),px=el.querySelector('.mt-b-x');
  return {w:Math.round(r.width),h:Math.round(r.height),fixe:el.classList.contains('fixe'),ct:getComputedStyle(el).containerType,
    vide:Math.round(rc.top+c.clientHeight-parseFloat(cs.paddingBottom)-bas),deb:c.scrollHeight-c.clientHeight,larg:c.scrollWidth-c.clientWidth,
    tete:Math.round(h.height),pastille:px&&vis(px)?Math.round(px.getBoundingClientRect().bottom-rc.top):null,
    S:sels.map(sel=>[...el.querySelectorAll(sel)].map(de))};
},[b,sels]);
const un=(m,i)=>m.S[i][0]||{vu:false};
const tous=(m,i)=>m.S[i];
// Un bloc seul, posé à une taille (w colonnes sur 12, h rangées de 8 px ; h = 0 : la hauteur du contenu).
const poser=async(b,w,h)=>{
  await p.evaluate(([b,w,h])=>{const D=mtDispo();D.caches=D.blocs.map(o=>o.b).filter(x=>x!==b);const o=mtBlocDe(b);o.x=0;o.y=0;o.w=w;o.h=h||30;o.auto=!h;mtGrille()},[b,w,h]);
  await tic(1500);
};
const graphe=b=>attendre(b=>{const g=document.querySelector('#mt-b-'+b+' .mt-g-c');return g&&g.querySelector('canvas')&&!g.classList.contains('att')},b,8000);
// Un graphique de Lightweight Charts : son cadre (.mt-g-c) et la racine du graphique, qui doit le suivre.
const lc=b=>p.evaluate(b=>{const g=document.querySelector('#mt-b-'+b+' .mt-g-c');if(!g)return null;const r=g.querySelector(':scope>div:not(.mt-vide)');
  return {g:Math.round(g.getBoundingClientRect().height),gw:Math.round(g.getBoundingClientRect().width),r:r?Math.round(r.getBoundingClientRect().height):null,rw:r?Math.round(r.getBoundingClientRect().width):null}},b);
const suit=G=>G&&Math.abs(G.r-G.g)<=2&&Math.abs(G.rw-G.gw)<=2;
const capture=async(b,nom)=>{const e=await p.$('#mt-b-'+b);if(e)await e.screenshot({path:S+'shots/mtt_'+b+'_'+nom+'_'+W+'.png'})};

if(mobile){
  // ══════════ En pile (écran étroit) : rien ne change, même pour un bloc dont la taille a été réglée sur grand écran ══════════
  await p.evaluate(()=>{const P=mtPref(),o=P.mur.blocs.find(x=>x.b==='niveaux');o.auto=false;o.h=90;mtGarder();mtGrille()});await tic(1200);
  const R=await p.evaluate(()=>({pile:!!document.querySelector('.mt-plan.pile'),
    size:[...document.querySelectorAll('.mt-plan>.mt-b')].filter(e=>getComputedStyle(e).containerType==='size').map(e=>e.dataset.b),
    esp:[...document.querySelectorAll('.mt-niv-e')].filter(e=>getComputedStyle(e).display!=='none').length,
    hNiv:document.getElementById('mt-b-niveaux').style.height,ch:getComputedStyle(document.querySelector('.mt-ch-g')).display}));
  ok(R.pile&&!R.size.length&&!R.esp&&R.hNiv===''&&R.ch==='contents','en pile : aucun bloc n’est un conteneur à deux dimensions ('+JSON.stringify(R)+'), le contenu garde sa mise en page');
  const deb=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(deb<=1,'en pile : rien ne déborde de l’écran ('+deb+' px)');
  // La carte réduite au téléphone : l'annonce et son compte à rebours sur une ligne, puis son jour et les deux boutons ;
  // la pastille de l'en-tête, qui redirait le compte à rebours, laisse sa place.
  maintenant=Date.parse('2026-10-14T21:45:45Z');await p.clock.pauseAt(maintenant);await tic(1500);
  const RT=await p.evaluate(()=>{const c=document.querySelector('#mt-b-chrono .mt-ch'),q=s=>c.querySelector(s).getBoundingClientRect(),cc=c.getBoundingClientRect();
    const px=document.querySelector('#mt-b-chrono .mt-b-x'),z=c.querySelector('.mt-ch-z');
    return {red:c.classList.contains('reduit'),h:Math.round(cc.height),t:c.querySelector('.mt-ch-t b').innerText.trim(),
      ligne:Math.abs(q('.mt-ch-t b').top+q('.mt-ch-t b').height/2-(q('.mt-ch-c').top+q('.mt-ch-c').height/2))<=8,
      rang:Math.abs(q('.mt-nx-cpr').top-q('.mt-ch-dt').top)<=2,cible:Math.round(Math.min(q('.mt-nx-cpr').height,q('.mt-ch-dt').height,q('.mt-nx-cpr').width,q('.mt-ch-dt').width)),
      dans:q('.mt-ch-c').right<=cc.right-8&&q('.mt-ch-a').right<=cc.right-8,
      z:z?z.querySelector('b').innerText.trim()+(z.querySelector('.mt-ch-zl').getBoundingClientRect().width>1?' à mettre à plat':''):'',zDans:!!z&&z.getBoundingClientRect().right<=q('.mt-ch-m').right+1,
      pil:!!px&&getComputedStyle(px).display!=='none'&&!!px.firstElementChild}});
  ok(RT.red&&RT.h<=100&&RT.t==='PPI m/m'&&RT.ligne&&RT.rang&&RT.cible>=40&&RT.dans&&!RT.pil,'au téléphone, la carte réduite ('+RT.h+' px) : « '+RT.t+' » et son compte à rebours sur une ligne, « Comprendre » et « Détails » sur une rangée, cibles de '+RT.cible+' px, pas de pastille en double dans l’en-tête');
  ok(RT.z==='2 comptes'&&RT.zDans,'« 2 comptes » à mettre à plat, en entier sur la deuxième ligne (« '+RT.z+' »)');
  await p.locator('#mt-b-chrono').screenshot({path:S+'shots/mtt_chrono_reduite_'+W+'.png'});
  ok(!natives.length,'aucune boîte native');
  console.log(errs.length?errs.join('\n'):'NO ERRORS');if(errs.length)process.exitCode=1;
  await fin();process.exit();
}

// ══════════ Un bloc qui suit son contenu : conteneur en largeur seulement ══════════
const A0=await p.evaluate(()=>[...document.querySelectorAll('.mt-plan>.mt-b')].map(e=>({b:e.dataset.b,ct:getComputedStyle(e).containerType,fixe:e.classList.contains('fixe')})));
// (la salle des traders, depuis le 6 novembre 2026, part à hauteur fixe : son champ reste en bas, sa liste défile)
{const S0=A0.filter(x=>x.b!=='salle'), Sa=A0.find(x=>x.b==='salle');
 ok(S0.length>=10&&S0.every(x=>!x.fixe&&x.ct==='inline-size')&&(!Sa||Sa.fixe&&Sa.ct==='size'),'la disposition de départ : '+S0.length+' blocs à la hauteur de leur contenu, conteneurs en largeur seulement'+(Sa?' ; la salle des traders à hauteur fixe':''));}
const fs0=un(await mes('chrono','.mt-ch-n'),0).fs,carte0=un(await mes('chrono','.mt-ch'),0).h;
const a1=await p.evaluate(()=>({esp:[...document.querySelectorAll('.mt-niv-e')].filter(e=>getComputedStyle(e).display!=='none').length,ch:getComputedStyle(document.querySelector('.mt-ch-g')).display,
  w:Math.round(document.getElementById('mt-b-chrono').getBoundingClientRect().width)}));
ok(a1.esp===0&&a1.ch==='contents','à la hauteur du contenu : l’échelle des niveaux reste une liste, la carte du chrono en portrait dans un bloc de '+a1.w+' px (compte à rebours de '+fs0+' px)'+(a1.esp||a1.ch!=='contents'?' — '+JSON.stringify(a1):''));

// ══════════ Un vrai geste : le coin d'un bloc tiré à la souris ══════════
// Le coin est amené dans l'écran (au tiers de la hauteur pour agrandir, aux quatre cinquièmes pour réduire), puis tiré.
const tirer=async(b,dx,dy)=>{
  const c=await p.evaluate(([b,dy])=>{const m=document.getElementById('mt'),e=document.getElementById('mt-b-'+b),r0=e.getBoundingClientRect();
    m.scrollTop=Math.max(0,m.scrollTop+r0.bottom-innerHeight*(dy>0?.35:.85));
    const r=e.querySelector('.mt-rz.se').getBoundingClientRect();return {x:r.left+12,y:r.top+12}},[b,dy]);
  await p.waitForTimeout(150);
  await p.mouse.move(c.x,c.y);await p.mouse.down();for(let i=1;i<=10;i++){await p.mouse.move(c.x+dx*i/10,c.y+dy*i/10);await p.waitForTimeout(16)}
  await p.mouse.up();await p.waitForTimeout(600);await p.clock.runFor(400)};
await tirer('niveaux',260,380);
let n=await mes('niveaux','.mt-niv-e');
const ech=await p.evaluate(()=>[...document.querySelectorAll('#mt-b-niveaux .mt-niv-e')].map(e=>({g:+getComputedStyle(e).getPropertyValue('--g'),h:e.getBoundingClientRect().height,t:(e.querySelector('span')||{}).textContent,lu:!!e.querySelector('span')&&getComputedStyle(e.querySelector('span')).display!=='none'})));
const ratios=ech.filter(e=>e.g>=3).map(e=>e.h/e.g),med=ratios.slice().sort((a,b)=>a-b)[Math.floor(ratios.length/2)];
ok(n.fixe&&n.ct==='size'&&n.h>600&&ech.length>=5&&ratios.every(r=>Math.abs(r/med-1)<.06)&&n.vide<=24&&n.deb<=2,
  'le coin tiré (+260, +380) : les niveaux remplissent le bloc ('+n.w+'×'+n.h+', '+n.vide+' px libres) et s’étagent comme sur une échelle de prix (écarts proportionnels aux points : '+ech.map(e=>Math.round(e.h)+' px pour '+e.g+' %').join(', ')+')');
ok(ech.filter(e=>e.h>=30).length>=2&&ech.filter(e=>e.h>=30).every(e=>e.lu&&/^\d[\d,.]* pts$/.test(e.t)),'les grands écarts disent leur distance en points ('+ech.filter(e=>e.lu).map(e=>e.t).join(', ')+')');
await capture('niveaux','geste');
await tirer('niveaux',-120,-560);
n=await mes('niveaux','.mt-niv li.prix','.mt-niv li:not(.mt-niv-e)');
const esp2=await p.evaluate(()=>[...document.querySelectorAll('#mt-b-niveaux .mt-niv-e')].map(e=>Math.round(e.getBoundingClientRect().height)));
ok(n.fixe&&n.h<320&&esp2.every(h=>h<=1)&&un(n,0).vu&&tous(n,1).length>=6,'réduit ('+n.w+'×'+n.h+') : l’échelle se resserre (écarts '+esp2.join('/')+' px), les niveaux restent, le dernier cours compris');
{const c=await p.evaluate(()=>{const m=document.getElementById('mt'),e=document.getElementById('mt-b-niveaux'),r0=e.getBoundingClientRect();m.scrollTop=Math.max(0,m.scrollTop+r0.bottom-innerHeight*.6);
  const r=e.querySelector('.mt-rz.se').getBoundingClientRect();return {x:r.left+12,y:r.top+12}});
 await p.waitForTimeout(150);await p.mouse.dblclick(c.x,c.y);await p.waitForTimeout(500);await p.clock.runFor(400)}
n=await mes('niveaux');
ok(!n.fixe&&n.ct==='inline-size'&&n.vide<=24,'double-clic sur le coin : de nouveau à la hauteur du contenu, conteneur en largeur seulement');

// ══════════ Un graphique tiré plus grand puis plus petit ne reste pas coincé ══════════
await attendre(()=>{const g=document.querySelector('#mt-b-oblig .mt-g-c');return g&&g.querySelector('canvas')},null,8000);
const g0=await lc('oblig');
await tirer('oblig',300,420);await p.waitForTimeout(500);
const g1=await lc('oblig'),o1=await mes('oblig');
await tirer('oblig',-300,-760);await p.waitForTimeout(500);
const g2=await lc('oblig'),o2=await mes('oblig');
ok(o1.fixe&&g1.g>g0.g+120&&suit(g1)&&g2.g<g1.g-120&&suit(g2),
  'le graphique des obligations suit le geste : '+g0.g+' px → '+g1.g+' (agrandi, bloc de '+o1.h+' px) → '+g2.g+' (réduit, bloc de '+o2.h+' px), le tracé toujours à la taille de son cadre ('+g1.r+', '+g2.r+')');
await p.evaluate(()=>{const o=mtBlocDe('oblig');o.auto=true;mtDisposer(true)});await tic(800);

// ══════════ Les quatre bords et les quatre coins (aussi par la gauche et par le haut) ══════════
// (demande de l'utilisateur, 15 octobre 2026 : « permettre d'agrandir ou de réduire une section à gauche et en haut également »)
const boites=()=>p.evaluate(()=>{const pl=document.getElementById('mt-plan').getBoundingClientRect(),o={};
  document.querySelectorAll('#mt-plan>.mt-b').forEach(b=>{const r=b.getBoundingClientRect();o[b.dataset.b]={x:Math.round(r.left-pl.left),y:Math.round(r.top-pl.top),w:Math.round(r.width),h:Math.round(r.height),b:Math.round(r.bottom-pl.top),d:Math.round(r.right-pl.left)}});return o});
const grille=()=>p.evaluate(()=>{const o={};mtDispo().blocs.forEach(b=>o[b.b]={x:b.x,y:b.y,w:b.w,h:b.h,auto:b.auto});return o});
const chevauche=L=>{const k=Object.keys(L);for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const a=L[k[i]],b=L[k[j]];if(a.x<b.x+b.w-1&&b.x<a.x+a.w-1&&a.y<b.y+b.h-1&&b.y<a.y+a.h-1)return k[i]+'/'+k[j]}return ''};
// Une poignée amenée dans l'écran (vers 420 px du haut, loin du défilement automatique), prise à côté de la poignée de
// déplacement pour le bord du haut, puis tirée.
const bord=async(b,k,dx,dy,fin)=>{
  const c=await p.evaluate(([b,k])=>{const m=document.getElementById('mt'),e=document.querySelector('#mt-b-'+b+' .mt-rz.'+k);m.scrollTop=Math.max(0,m.scrollTop+e.getBoundingClientRect().top-420);
    const r=e.getBoundingClientRect();return {x:/^[ns]$/.test(k)?r.left+30:r.left+r.width/2,y:/^[ew]$/.test(k)?r.top+30:r.top+r.height/2}},[b,k]);
  await p.waitForTimeout(150);await p.mouse.move(c.x,c.y);await p.mouse.down();
  for(let i=1;i<=10;i++){await p.mouse.move(c.x+dx*i/10,c.y+dy*i/10);await p.waitForTimeout(16)}
  if(fin)await fin();
  await p.mouse.up();await p.waitForTimeout(600);await p.clock.runFor(400)};
const retablir=async()=>{await p.evaluate(()=>mtRetablir());await tic(800)};
await retablir();
let B0=await boites(),G0=await grille();
// Le bord gauche : le bord droit reste où il est ; le voisin côte à côte rétrécit d'autant (vue partagée), il ne descend pas.
await bord('comptes','w',-118,0);
let B1=await boites(),G1=await grille();
ok(G1.comptes.x===G0.comptes.x-1&&G1.comptes.w===G0.comptes.w+1&&Math.abs(B1.comptes.d-B0.comptes.d)<=1&&!G1.comptes.auto&&G1.chrono.y===G0.chrono.y&&G1.chrono.x===G0.chrono.x&&G1.chrono.w===G0.chrono.w-1&&!chevauche(B1),
  'tiré par la gauche, « Tes comptes » gagne une colonne ('+G0.comptes.x+'+'+G0.comptes.w+' → '+G1.comptes.x+'+'+G1.comptes.w+'), son bord droit ne bouge pas ; le chrono, côte à côte, en perd une ('+G0.chrono.w+' → '+G1.chrono.w+') et reste à sa place, rien ne se chevauche');
await retablir();
// Le bord du haut : le bas reste où il est, le bloc juste au-dessus raccourcit d'autant.
B0=await boites();G0=await grille();
await bord('fed','n',0,-104);
B1=await boites();G1=await grille();
ok(Math.abs(B1.fed.b-B0.fed.b)<=2&&B0.fed.y-B1.fed.y>=88&&B0.fed.y-B1.fed.y<=120&&G0.oblig.h-G1.oblig.h===G1.fed.h-G0.fed.h&&!G1.oblig.auto&&!chevauche(B1),
  'tiré par le haut (−104 px), la Fed grandit vers le haut ('+B0.fed.y+' → '+B1.fed.y+' px), son bas reste ('+B0.fed.b+' → '+B1.fed.b+') ; les obligations, juste au-dessus, cèdent '+(G0.oblig.h-G1.oblig.h)+' rangées');
await capture('fed','haut');
await retablir();B0=await boites();G0=await grille();
await bord('fed','n',0,90);
B1=await boites();G1=await grille();
ok(Math.abs(B1.fed.b-B0.fed.b)<=2&&B1.fed.y-B0.fed.y>=72&&G1.oblig.h-G0.oblig.h===G0.fed.h-G1.fed.h&&!chevauche(B1),
  'repoussé par le haut (+90 px), la Fed rétrécit vers le bas, son bas reste ; les obligations rallongent d’autant (+'+(G1.oblig.h-G0.oblig.h)+' rangées)');
await retablir();B0=await boites();G0=await grille();
await bord('chrono','n',0,-80);
B1=await boites();G1=await grille();
ok(Math.abs(B1.chrono.b-B0.chrono.b)<=2&&B0.chrono.y-B1.chrono.y>=64&&B1.briefing.h<B0.briefing.h-60&&!G1.briefing.auto&&!chevauche(B1),
  'le chrono tiré par le haut : le briefing, au-dessus, raccourcit ('+B0.briefing.h+' → '+B1.briefing.h+' px), le chrono grandit vers le haut et garde son bas');
// Échap pendant le geste : tout revient.
await retablir();B0=await boites();
await bord('fed','n',0,-120,()=>p.keyboard.press('Escape'));
B1=await boites();
ok(JSON.stringify(B0)===JSON.stringify(B1),'Échap pendant le geste : rien n’a bougé');
// Le coin haut-gauche : le voisin côte à côte (plus haut) rétrécit, le bloc du dessus cède la place. Le geste monte d'au plus
// 60 px sans passer le bas des niveaux, au-dessus du mouvement dans la colonne que les poids lourds prennent à gauche : la hauteur
// du chrono, en tête de cette colonne, suit son contenu (ses rangées Pays et Impact, 31 octobre 2026) ; plus haut, les niveaux
// céderaient aussi une rangée et le mouvement remonterait d'autant — un autre geste que celui-ci.
B0=await boites();G0=await grille();
await bord('lourds','nw',-118,-Math.max(8,Math.min(60,(G0.lourds.y-G0.niveaux.y-G0.niveaux.h)*8-4)));
B1=await boites();G1=await grille();
ok(G1.lourds.x===G0.lourds.x-1&&G1.lourds.x+G1.lourds.w===G0.lourds.x+G0.lourds.w&&G1.lourds.y<G0.lourds.y&&G1.mouvement.w===G0.mouvement.w-1&&G1.mouvement.y===G0.mouvement.y&&G1.discipline.h<G0.discipline.h&&!chevauche(B1),
  'le coin haut-gauche des poids lourds : ils gagnent une colonne et montent ('+G0.lourds.y+' → '+G1.lourds.y+') ; le mouvement, côte à côte, rétrécit sans descendre ; la discipline, au-dessus, cède '+(G0.discipline.h-G1.discipline.h)+' rangées');
// Au clavier : Alt + Maj + flèches = par le haut et par la gauche.
await retablir();G0=await grille();
await p.evaluate(()=>{document.querySelector('#mt-b-fed .mt-poignee').focus()});
await p.keyboard.press('Alt+Shift+ArrowUp');await tic(500);
G1=await grille();
await p.keyboard.press('Alt+Shift+ArrowLeft');await tic(500);
const G2=await grille(),lbl=await p.evaluate(()=>document.querySelector('#mt-b-fed .mt-poignee').getAttribute('aria-label'));
ok(G1.fed.h===G0.fed.h+5&&G1.oblig.h===G0.oblig.h-5&&G2.fed.x===G0.fed.x-1&&G2.fed.x+G2.fed.w===G0.fed.x+G0.fed.w&&/Alt \+ Maj/.test(lbl),
  'au clavier : Alt + Maj + ↑ grandit par le haut (les obligations cèdent 5 rangées), Alt + Maj + ← par la gauche (le bord droit reste)');
// Double-clic sur un bord : la hauteur suit de nouveau le contenu.
{const c=await p.evaluate(()=>{const m=document.getElementById('mt'),e=document.querySelector('#mt-b-fed .mt-rz.w');m.scrollTop=Math.max(0,m.scrollTop+e.getBoundingClientRect().top-420);const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+30}});
 await p.waitForTimeout(150);await p.mouse.dblclick(c.x,c.y);await tic(500)}
ok((await grille()).fed.auto===true,'double-clic sur le bord gauche : la hauteur suit de nouveau le contenu');
const rz=await p.evaluate(()=>[...document.querySelectorAll('#mt-b-fed .mt-rz')].map(e=>e.dataset.rz+':'+getComputedStyle(e).cursor).join(' '));
ok(['n:ns-resize','s:ns-resize','e:ew-resize','w:ew-resize','ne:nesw-resize','nw:nwse-resize','sw:nesw-resize','se:nwse-resize'].every(x=>rz.includes(x)),'quatre bords et quatre coins, chacun avec son curseur ('+rz+')');
await retablir();

// ══════════ La vue partagée : deux blocs côte à côte se partagent la place ══════════
// (demande de l'utilisateur, 15 octobre 2026 : « quand y'a deux éléments côte à côte, l'élément qui s'agrandit fait réduire
// celui qui est collé et inversement, comme dans Arc »). Disposition de départ : chrono | comptes | fil, de 4 colonnes chacun.
{
  const P=await p.evaluate(()=>MT.cw+MT_G);
  const prendre=async(b,k)=>{const c=await p.evaluate(([b,k])=>{const m=document.getElementById('mt'),e=document.querySelector('#mt-b-'+b+' .mt-rz.'+k);m.scrollTop=Math.max(0,m.scrollTop+e.getBoundingClientRect().top-420);
      const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+30}},[b,k]);
    await p.waitForTimeout(150);await p.mouse.move(c.x,c.y);await p.mouse.down();return c};
  const tirer=async(c,dx)=>{for(let i=1;i<=10;i++){await p.mouse.move(c.x+dx*i/10,c.y);await p.waitForTimeout(16)}};
  const lacher=async()=>{await p.mouse.up();await p.waitForTimeout(600);await p.clock.runFor(400)};
  const suivent=()=>p.evaluate(()=>[...document.querySelectorAll('#mt-plan>.mt-b.mt-suit')].map(e=>e.dataset.b).sort().join(','));
  const largeurs=G=>['chrono','comptes','fil'].map(b=>b+' '+G[b].x+'+'+G[b].w).join(' · ');
  await retablir();B0=await boites();G0=await grille();
  // Pendant le geste, au pixel près : le bord du voisin suit la séparation (l'écart entre deux blocs reste le même).
  let c=await prendre('fil','w');await tirer(c,-P*.6);
  let Bm=await boites(),sv=await suivent(),tr=await p.evaluate(()=>getComputedStyle(document.getElementById('mt-b-comptes')).transitionProperty);
  ok(sv==='comptes'&&Math.abs((Bm.fil.x-Bm.comptes.d)-16)<=1&&Bm.fil.x<B0.fil.x-60&&Bm.comptes.x===B0.comptes.x&&Bm.comptes.y===B0.comptes.y&&!/left|width/.test(tr),
    'pendant le geste : le bord gauche du fil avance de '+(B0.fil.x-Bm.fil.x)+' px, « Tes comptes » le suit au pixel près (écart '+(Bm.fil.x-Bm.comptes.d)+' px), sans retard ni descente');
  await tirer({x:c.x-P*.6,y:c.y},-P*.4);await lacher();
  B1=await boites();G1=await grille();
  ok(G1.fil.x===G0.fil.x-1&&G1.fil.w===G0.fil.w+1&&G1.comptes.x===G0.comptes.x&&G1.comptes.w===G0.comptes.w-1&&G1.comptes.y===G0.comptes.y&&JSON.stringify(G1.chrono)===JSON.stringify(G0.chrono)&&!chevauche(B1)&&!(await suivent()),
    'lâché d’une colonne : le fil en gagne une, « Tes comptes » en perd une et reste à sa place, le chrono ne bouge pas ('+largeurs(G1)+')');
  await capture('fil','partage');
  // Deux colonnes : « Tes comptes » est à sa largeur minimale, il glisse et le chrono rétrécit à son tour (en cascade).
  await retablir();c=await prendre('fil','w');await tirer(c,-P*2);
  Bm=await boites();sv=await suivent();
  await lacher();B1=await boites();G1=await grille();
  ok(sv==='chrono,comptes'&&G1.fil.x===G0.fil.x-2&&G1.comptes.w===3&&G1.comptes.x===G0.comptes.x-1&&G1.chrono.w===3&&G1.chrono.y===G0.chrono.y&&G1.comptes.y===G0.comptes.y&&!chevauche(B1),
    'deux colonnes : « Tes comptes », à 3 colonnes, glisse et le chrono rétrécit à son tour, les deux suivent pendant le geste ('+largeurs(G1)+')');
  // Plus loin : toute la chaîne est au minimum, le bord s'arrête.
  await retablir();c=await prendre('fil','w');await tirer(c,-P*3);
  Bm=await boites();await lacher();G1=await grille();
  ok(G1.fil.x===G0.fil.x-2&&G1.comptes.w===3&&G1.chrono.w===3&&Math.abs(Bm.fil.x-(B0.fil.x-2*P))<=2,
    'trois colonnes : chacun à sa largeur minimale, le bord s’arrête à deux (le pointeur continue, le bloc non) ('+largeurs(G1)+')');
  // Par-dessus tout le voisin : il passe dessous, comme avant ; le chrono retrouve sa largeur.
  await retablir();c=await prendre('fil','w');await tirer(c,-P*4);await lacher();
  B1=await boites();G1=await grille();
  ok(G1.fil.x===G0.comptes.x&&G1.comptes.y>=G1.fil.y+G1.fil.h&&G1.comptes.x===G0.comptes.x&&G1.comptes.w===G0.comptes.w&&JSON.stringify(G1.chrono)===JSON.stringify(G0.chrono)&&!chevauche(B1),
    'tiré par-dessus tout « Tes comptes » : il passe sous le fil, avec sa largeur ; le chrono n’a pas bougé ('+largeurs(G1)+')');
  // Et inversement : le bord recule, le voisin collé grandit avec lui.
  await retablir();c=await prendre('comptes','e');await tirer(c,P);await lacher();
  G1=await grille();B1=await boites();
  ok(G1.comptes.w===G0.comptes.w+1&&G1.fil.x===G0.fil.x+1&&G1.fil.w===G0.fil.w-1&&G1.oblig.x===G0.oblig.x+1&&G1.fil.y===G0.fil.y&&!chevauche(B1),
    'par la droite : « Tes comptes » gagne une colonne, le fil et les obligations, côte à côte, en perdent une sans descendre');
  c=await prendre('comptes','e');await tirer(c,-P);await lacher();
  const G2=await grille();
  ok(G2.comptes.w===G0.comptes.w&&G2.fil.x===G0.fil.x&&G2.fil.w===G0.fil.w&&!chevauche(await boites()),
    'et inversement : « Tes comptes » rend sa colonne, le fil collé à lui grandit d’autant ('+G2.fil.x+'+'+G2.fil.w+')');
  // Échap pendant le geste : tout revient, même les voisins.
  await retablir();B0=await boites();
  c=await prendre('fil','w');await tirer(c,-P*2);await p.keyboard.press('Escape');await lacher();
  ok(JSON.stringify(await boites())===JSON.stringify(B0)&&!(await suivent()),'Échap pendant le partage : le fil et ses voisins reviennent');
  // Au clavier : Alt + Maj + ← partage aussi ; bloqué, un appui de plus fait passer le voisin collé dessous.
  await retablir();G0=await grille();
  await p.evaluate(()=>{document.querySelector('#mt-b-fil .mt-poignee').focus()});
  const K=[];for(let i=0;i<3;i++){await p.keyboard.press('Alt+Shift+ArrowLeft');await tic(400);K.push(await grille())}
  ok(K[0].fil.x===G0.fil.x-1&&K[0].comptes.w===G0.comptes.w-1&&K[0].comptes.y===G0.comptes.y&&K[1].chrono.w===3&&K[1].comptes.w===3&&K[1].fil.x===G0.fil.x-2
    &&K[2].fil.x===G0.fil.x-3&&K[2].comptes.y>=K[2].fil.y+K[2].fil.h&&!chevauche(await boites()),
    'au clavier : Alt + Maj + ← fait rétrécir « Tes comptes », puis le chrono ; bloqué, l’appui suivant fait passer « Tes comptes » dessous');
  await retablir();
}

// ══════════ Chaque bloc, à quatre tailles ══════════
// grand : 8 colonnes × 100 rangées (≈ 930 × 784) ; haut : 3 × 110 (≈ 340 × 864) ; petit : 3 × 28 (≈ 340 × 208) ; bas : 12 × 30 (≈ 1 400 × 224).
const T={grand:[8,100],haut:[3,110],petit:[3,28],bas:[12,30]};
const R={};
const BLOCS=['chrono','niveaux','mouvement','lourds','briefing','fed','oblig','carte','fil','comptes','discipline'];
for(const b of BLOCS){
  R[b]={};
  for(const t of Object.keys(T)){await poser(b,...T[t]);R[b][t]=await mes(b);await capture(b,t)}
}
// Rien ne déborde en largeur, la pastille de l'en-tête ne mord jamais sur le contenu.
const larg=[],past=[];
BLOCS.forEach(b=>Object.keys(T).forEach(t=>{const m=R[b][t];if(m.larg>0)larg.push(b+' '+t+' ('+m.larg+' px)');if(m.pastille!=null&&m.pastille>1)past.push(b+' '+t+' ('+m.pastille+' px)')}));
ok(!larg.length,'à toutes les tailles, rien ne déborde en largeur'+(larg.length?' : '+larg.join(', '):''));
ok(!past.length,'à toutes les tailles, la pastille de l’en-tête reste dans l’en-tête'+(past.length?' : '+past.join(', '):''));
// Agrandis, les blocs à élément principal n'ont plus de grand vide en bas.
const ELAS=['chrono','niveaux','mouvement','lourds','briefing','fed','oblig','carte','fil'];
ok(ELAS.every(b=>R[b].grand.vide<=40&&R[b].haut.vide<=40),'agrandis (grand et haut), aucun grand vide sous le contenu : '+ELAS.map(b=>b+' '+R[b].grand.vide+'/'+R[b].haut.vide).join(', '));
// La carte thermique à ses quatre tailles, avec les logos des entreprises (des monogrammes ici : aucun logo n'est servi) et le
// sélecteur des marchés (31 octobre 2026) : chaque logo dans sa case, le sélecteur dans le bloc, rien ne déborde ; dans un bloc
// trop bas, le sélecteur part (le titre du bloc dit le marché).
{
  const KT={};
  for(const t of Object.keys(T)){
    await poser('carte',...T[t]);
    KT[t]=await p.evaluate(()=>{const b=document.getElementById('mt-b-carte'),B=b.getBoundingClientRect(),w=b.querySelector('.mt-hm-mk-w');
      const L=[...b.querySelectorAll('.mt-hm-t .mt-hm-lgo')],hors=L.filter(i=>{const q=i.getBoundingClientRect(),r=i.closest('.mt-hm-t').getBoundingClientRect();return q.left<r.left-.5||q.right>r.right+.5||q.top<r.top-.5||q.bottom>r.bottom+.5});
      const vu=!!w&&getComputedStyle(w).display!=='none',wr=w&&w.getBoundingClientRect(),c=b.querySelector('.mt-b-c');
      return {n:L.length,hors:hors.length,rail:vu,dans:!vu||(wr.left>=B.left-1&&wr.right<=B.right+1&&wr.top>=B.top-1&&wr.bottom<=B.bottom+1),larg:c.scrollWidth-c.clientWidth}});
  }
  ok(Object.keys(T).every(t=>KT[t].n>0&&!KT[t].hors&&KT[t].dans&&KT[t].larg<=0),'la carte à ses quatre tailles : des logos dans leurs cases ('+Object.keys(T).map(t=>t+' '+KT[t].n).join(', ')+'), le sélecteur des marchés dans le bloc, rien ne déborde'
    +(Object.keys(T).every(t=>!KT[t].hors&&KT[t].dans&&KT[t].larg<=0)?'':' — '+JSON.stringify(KT)));
  ok(KT.grand.rail&&KT.haut.rail&&!KT.petit.rail&&!KT.bas.rail,'le sélecteur des marchés en tête de la carte, parti dans un bloc trop bas ('+Object.keys(T).map(t=>t+' '+(KT[t].rail?'oui':'non')).join(', ')+')');
}

// ── Le chrono ──
// L'horloge de la page avance aussi en temps réel : les gestes d'avant ont pu mener au CPI de 14:30. La grande carte se
// mesure avant l'annonce (14:27:30), compte à rebours plein écran et bulles refermés.
await p.clock.setSystemTime(Date.parse('2026-10-14T12:27:30Z'));await tic(800);
await p.evaluate(()=>{if(typeof mtCineFermer==='function')mtCineFermer('fin');MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true);mtRendreBloc('chrono')});await tic(300);
await poser('chrono',8,100);
let c=await mes('chrono','.mt-ch-n','.mt-ch-g','.mt-ch-d','.mt-cal','.mt-cal li:not(.mt-cal-now)');
let lay=await p.evaluate(()=>({ch:getComputedStyle(document.querySelector('.mt-ch')).display,ul:getComputedStyle(document.querySelector('.mt-cal ul')).overflowY}));
ok(lay.ch==='grid'&&un(c,1).vu&&un(c,2).vu&&un(c,2).x>un(c,1).x+200&&un(c,0).fs>fs0+12&&un(c,3).vu&&un(c,3).h>=150&&lay.ul==='auto'&&c.deb<=2,
  'chrono agrandi ('+c.w+'×'+c.h+') : la carte en paysage (l’annonce à gauche, prévisions et règles des firmes à droite), le compte à rebours grossit ('+fs0+' → '+un(c,0).fs+' px), le calendrier prend le reste ('+un(c,3).h+' px) et défile seul');
await poser('chrono',3,110);
c=await mes('chrono','.mt-ch-n','.mt-cal','.mt-ch-p');
lay=await p.evaluate(()=>getComputedStyle(document.querySelector('.mt-ch')).display);
ok(lay!=='grid'&&un(c,0).vu&&un(c,0).dans&&!un(c,1).vu&&un(c,2).vu&&c.deb<=2,'chrono haut et étroit ('+c.w+'×'+c.h+') : en portrait, la carte remplit le bloc (prévisions comprises) ; le calendrier attend un bloc plus haut ('+JSON.stringify({ch:lay,deb:c.deb})+')');
await poser('chrono',4,124);
c=await mes('chrono','.mt-cal','.mt-cal li:not(.mt-cal-now)');
ok(un(c,0).vu&&un(c,0).h>=150&&tous(c,1).filter(x=>x.dans).length>=3&&c.deb<=2,'chrono plus haut ('+c.w+'×'+c.h+') : le calendrier revient, avec au moins trois annonces en vue ('+un(c,0).h+' px, '+tous(c,1).filter(x=>x.dans).length+' annonces)');
await poser('chrono',3,28);
c=await mes('chrono','.mt-ch-n','.mt-ch-t b','.mt-cal','.mt-zones','.mt-ch-p');
ok(un(c,0).vu&&un(c,0).dans&&un(c,1).vu&&un(c,1).dans&&!un(c,2).vu&&!un(c,3).vu&&!un(c,4).vu&&c.pastille===null&&c.tete<=40&&c.deb<=2,
  'chrono réduit ('+c.w+'×'+c.h+') : l’annonce et le compte à rebours, entiers ; le reste s’efface (calendrier, règles, prévisions, pastille redondante de l’en-tête)');
await poser('chrono',12,30);
c=await mes('chrono','.mt-ch-n','.mt-ch-p>div:not(.mt-ch-p-h)','.mt-ch-g','.mt-ch-d');
ok(un(c,0).vu&&un(c,0).dans&&un(c,1).vu&&un(c,1).dans&&un(c,3).x>un(c,2).x+300&&c.deb<=2,'chrono large et bas ('+c.w+'×'+c.h+') : en paysage, le compte à rebours à gauche et les prévisions à droite, tout en vue ('+c.deb+' px à défiler)');

// ── Les niveaux, le mouvement, les poids lourds ──
await poser('niveaux',12,30);
n=await mes('niveaux','.mt-niv li:not(.mt-niv-e)');
const xs=[...new Set(tous(n,0).map(s=>s.x))];
ok(xs.length===2&&tous(n,0).every(s=>s.vu&&s.dans)&&n.deb<=2,'niveaux larges et bas ('+n.w+'×'+n.h+') : sur deux colonnes, tous en vue');
await poser('mouvement',8,100);
let m=await mes('mouvement','.mt-mv','.mt-mv-g','.mt-mv-h em');
ok(tous(m,0).length===2&&tous(m,0)[0].y===tous(m,0)[1].y&&tous(m,0)[1].x>tous(m,0)[0].x+200&&un(m,1).h>=60&&un(m,2).fs>=36&&m.vide<=40,'mouvement agrandi ('+m.w+'×'+m.h+') : NQ et ES côte à côte, jauge de '+un(m,1).h+' px, ±… en '+un(m,2).fs+' px');
await poser('mouvement',3,28);
m=await mes('mouvement','.mt-mv p','.mt-mv-g');
ok(!un(m,0).vu&&un(m,1).vu&&un(m,1).dans,'mouvement réduit : la phrase part, la jauge du NQ reste en vue');
await poser('lourds',8,100);
let l=await mes('lourds','.mt-lds li');
const hl=tous(l,0).map(s=>s.h);
ok(hl.length===8&&Math.min(...hl)>=70&&Math.max(...hl)/Math.min(...hl)<1.3&&l.vide<=24,'poids lourds agrandis : les huit lignes se partagent la hauteur ('+hl.join('/')+' px)');
await poser('lourds',12,30);
l=await mes('lourds','.mt-lds li');
ok([...new Set(tous(l,0).map(s=>s.x))].length===2&&l.deb<=24,'poids lourds larges et bas : sur deux colonnes ('+l.deb+' px à faire défiler)');

// ── Le briefing, la Fed, les obligations, la carte, le fil ──
await poser('briefing',8,100);
let bf=await mes('briefing','.mt-bf-l');
ok(tous(bf,0).every(s=>s.vu&&s.h>=110)&&bf.vide<=24,'briefing agrandi : les lignes se partagent la hauteur ('+tous(bf,0).map(s=>s.h).join('/')+' px)');
await poser('briefing',12,30);
bf=await mes('briefing','.mt-pj','.mt-bf-l');
ok(!un(bf,0).vu&&tous(bf,1).length>=4&&tous(bf,1).every(s=>s.vu&&s.dans)&&bf.deb<=2,'briefing large et bas : le plan du jour s’efface, les lignes sur une rangée, toutes en vue');
await poser('fed',8,100);
let f=await mes('fed','.mt-fed-a','.mt-fed-b','.mt-fed-tr');
ok(un(f,1).x>un(f,0).x+300&&un(f,2).h>150&&f.vide<=40,'la Fed agrandie : la réunion et la trajectoire côte à côte, la trajectoire s’étire ('+un(f,2).h+' px)');
await poser('fed',12,30);
f=await mes('fed','.mt-fed-t','.mt-fed-d','.mt-fed-tr');
ok(!un(f,0).vu&&!un(f,1).vu&&un(f,2).vu&&f.deb<=8,'la Fed large et basse : le tableau et la distribution partent, la trajectoire reste ('+f.deb+' px à défiler)');
await poser('fed',3,28);
f=await mes('fed','.mt-fed-b','.mt-fed-act');
ok(!un(f,0).vu&&un(f,1).vu,'la Fed réduite : la fourchette et la réunion restent, la trajectoire attend un bloc plus grand');
await poser('oblig',3,110);await graphe('oblig');
let o=await mes('oblig','.mt-ob-cb','.mt-ob-pe'),og=await lc('oblig');
ok(!un(o,0).vu&&!un(o,1).vu&&og.g>=280&&suit(og)&&o.deb<=2,'obligations hautes et étroites : la courbe et les pentes attendent, le graphique prend la place ('+og.g+' px, '+o.deb+' px à défiler)');
await poser('oblig',8,100);await graphe('oblig');
o=await mes('oblig','.mt-ob-cb','.mt-cb');og=await lc('oblig');
ok(un(o,0).vu&&un(o,1).h>=200&&og.g>=280&&suit(og)&&o.vide<=40,'obligations agrandies : deux colonnes, le graphique ('+og.g+' px) et la courbe des taux ('+un(o,1).h+' px) s’étirent');
await poser('oblig',12,30);
o=await mes('oblig','.mt-obl-r','.mt-ob-g');
ok(tous(o,0).length===5&&tous(o,0).every(s=>s.vu&&s.dans)&&un(o,1).vu&&o.deb<=12,'obligations larges et basses : les cinq échéances en vue, le graphique à côté ('+o.deb+' px à défiler)'+(o.deb<=12?'':' — '+JSON.stringify(tous(o,0).map(x=>[x.y,x.h,x.dans]))+' '+JSON.stringify(un(o,1))));
await poser('carte',8,100);
let k=await mes('carte','.mt-carte');
ok(un(k,0).h>=600&&k.vide<=40,'la carte agrandie remplit le bloc ('+un(k,0).h+' px)');
await poser('fil',8,100);
let fl=await mes('fil','.mt-fil');
ok(fl.vide<=40&&fl.deb<=2,'le fil agrandi remplit le bloc');

// ── Tes comptes et ta discipline ──
await poser('comptes',3,28);
let cp=await mes('comptes','.mt-cpt-tete .mt-ln>span','.mt-cpt-l');
let ov=await p.evaluate(()=>getComputedStyle(document.querySelector('.mt-cpt-l')).overflowY);
ok(un(cp,0).vu&&un(cp,0).dans&&ov==='auto','comptes réduits : les lignes du haut (premier flat, comptes à mettre à plat) restent en vue, la liste défile seule'+(un(cp,0).dans&&ov==='auto'?'':' — '+JSON.stringify({tete:un(cp,0),ov,deb:cp.deb})));
await poser('comptes',12,30);
cp=await mes('comptes','.mt-cpts.seuls>.mt-cpt');
ok(tous(cp,0).length>=2&&[...new Set(tous(cp,0).map(s=>s.x))].length===2,'comptes larges : les comptes seuls sur deux colonnes');
await poser('discipline',12,30);
let ds=await mes('discipline','.mt-dsc-v','.mt-dsc-l','.mt-ses');
ok(un(ds,1).x>un(ds,0).x+300&&un(ds,2).vu&&un(ds,2).dans,'discipline large et basse : la frise et l’anneau à gauche, les règles à cocher à droite');
await poser('discipline',8,100);
ds=await mes('discipline','.mt-ses','.mt-dsc-l');
ov=await p.evaluate(()=>getComputedStyle(document.querySelector('.mt-dsc-l')).overflowY);
ok(un(ds,0).vu&&un(ds,0).dans&&ov==='auto'&&ds.deb<=2,'discipline agrandie : la frise reste en haut, les règles défilent seules'+(ds.deb<=2&&ov==='auto'&&un(ds,0).dans?'':' — '+JSON.stringify({ses:un(ds,0),l:un(ds,1),ov,deb:ds.deb})));

// ══════════ La bibliothèque : un graphique remplit son bloc, puis rapetisse ══════════
const kb=await p.evaluate(()=>[mtBibAjouter('es'),mtBibAjouter('cpi')]);
await tic(1500);
for(const [i,b] of kb.entries()){
  await poser(b,8,100);await graphe(b);await p.waitForTimeout(300);
  const G=await lc(b),M=await mes(b);
  await poser(b,3,28);await p.waitForTimeout(300);
  const M3=await mes(b,'.mt-ac-p, .mt-mc-d','.mt-g','.mt-bb');
  await poser(b,4,0);await graphe(b);await p.waitForTimeout(300);
  const g4=await lc(b);
  ok(G.g>=420&&suit(G)&&M.vide<=40&&g4.g<=262&&suit(g4),
    (i?'un chiffre macro (CPI)':'un actif (ES)')+' : graphique de '+G.g+' px dans un grand bloc, '+g4.g+' px à la hauteur du contenu — le tracé à la taille de son cadre ('+[G,g4].map(x=>x.r+'×'+x.rw+' / '+x.g+'×'+x.gw).join(', ')+')');
  ok(un(M3,0).vu&&un(M3,0).dans&&!un(M3,1).vu&&!un(M3,2).vu&&M3.deb<=4,(i?'le CPI':'l’ES')+' dans un tout petit bloc ('+M3.w+'×'+M3.h+') : le dernier chiffre seul, en vue ; le graphique et les périodes attendent un bloc plus grand');
  await capture(b,'bib');
}

// ══════════ La carte réduite : l'annonce est loin (plus de 8 h), le calendrier passe devant ══════════
// (demande de l'utilisateur, 15 octobre 2026 : « la grosse annonce de demain en plus petit, qu'on voie mieux le calendrier »,
// puis « encore plus petit, comme ça j'ai une bonne vision de tout » : deux lignes, une seule dans un bloc large)
const red=()=>p.evaluate(()=>{const c=document.querySelector('#mt-b-chrono .mt-ch');if(!c)return null;const q=s=>c.querySelector(s),vis=x=>!!x&&getComputedStyle(x).display!=='none'&&x.getClientRects().length>0;
  const cal=document.querySelector('#mt-b-chrono .mt-cal-st');
  return {red:c.classList.contains('reduit'),grand:!!q('.mt-ch-n'),h:Math.round(c.getBoundingClientRect().height),n:(q('.mt-ch-c span')||{}).textContent||'',e:(q('.mt-sr')||{}).textContent||'',
    t:q('.mt-ch-m')?q('.mt-ch-m').getAttribute('data-tip'):'',q:(q('.mt-ch-q')||{}).textContent||'',z:(q('.mt-ch-z')||{}).textContent||'',zt:q('.mt-ch-z')?q('.mt-ch-z').getAttribute('data-tip'):'',
    dt:q('.mt-ch-dt')&&q('.mt-ch-dt').getAttribute('aria-expanded'),det:vis(q('#mt-ch-det')),
    prev:[...c.querySelectorAll('#mt-ch-det .mt-ch-p>div:not(.mt-ch-p-h)')].map(r=>r.textContent),zones:[...c.querySelectorAll('#mt-ch-det .mt-zone')].map(x=>x.textContent),
    focus:document.activeElement&&document.activeElement.classList.contains('mt-ch-dt'),ecart:cal&&vis(cal)?Math.round(cal.getBoundingClientRect().top-c.getBoundingClientRect().bottom):null,
    jour:(document.querySelector('#mt-b-chrono .mt-cj-d.on')||{}).dataset?.j||''}});
// La liste du calendrier, dans sa fenêtre qui défile : les lignes vraiment visibles, la position, les fondus.
const liste=()=>p.evaluate(()=>{const ul=document.querySelector('#mt-b-chrono .mt-cal ul');if(!ul)return null;const ru=ul.getBoundingClientRect();
  const vis=[...ul.querySelectorAll('li')].filter(l=>{const r=l.getBoundingClientRect();return r.top>=ru.top-1&&r.bottom<=ru.bottom+1});
  return {st:Math.round(ul.scrollTop),max:ul.scrollHeight-ul.clientHeight,lignes:vis.length,now:vis.some(l=>l.classList.contains('mt-cal-now')),
    prem:(vis.find(l=>!l.classList.contains('mt-cal-now'))?.querySelector('time')||{}).textContent||'',dh:ul.classList.contains('d-h'),db:ul.classList.contains('d-b')}});
await p.evaluate(()=>{const P=mtPref();P.mur=mtDispoPropre(null,'mur');mtGarder();mtGrille()});await tic(800);
maintenant=Date.parse('2026-10-14T21:45:45Z');await p.clock.pauseAt(maintenant);await tic(1500);
// Le CPI de 14:30 a pu ouvrir le compte à rebours plein écran pendant les gestes d'avant : on le referme, avec les bulles.
await p.evaluate(()=>{if(typeof mtCineFermer==='function')mtCineFermer('fin');MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true)});await tic(800);
let r1=await red();
ok(r1&&r1.red&&!r1.grand&&/^14:44:\d\d$/.test(r1.n)&&r1.q==='Demain à 14:30'&&r1.t==='Demain, jeudi 15 oct. à 14:30 · Prix à la production (PPI)'&&r1.e==='Prochaine annonce à fort impact',
  'à 23:45, le PPI de demain : la carte réduite (« '+r1.q+' », en entier dans sa bulle ; compte à rebours '+r1.n+' en petit)');
ok(r1.h<=76&&r1.h*5<carte0&&r1.ecart!==null&&r1.ecart<=24,'elle fait '+r1.h+' px au lieu de '+carte0+' : le calendrier vient juste dessous ('+r1.ecart+' px)');
ok(r1.z==='2 comptes à mettre à plat'&&/Alpha Zero 50K/.test(r1.zt)&&/14:28/.test(r1.zt)&&r1.dt==='false'&&!r1.det,'les comptes à mettre à plat dans la deuxième ligne (leurs règles dans la bulle : « '+r1.zt+' ») ; prévisions et règles des firmes repliées');
await p.click('#mt-b-chrono .mt-ch-dt');await tic(400);
let r2=await red();
ok(r2.dt==='true'&&r2.det&&r2.prev.length===1&&/PPI/.test(r2.prev[0])&&/0\.2%/.test(r2.prev[0])&&r2.zones.some(z=>/Alpha Zero 50K/.test(z)&&/14:28/.test(z))&&r2.zones.some(z=>/TPT Pro 50K/.test(z))&&r2.focus,
  '« Détails » déplie les prévisions et les règles des firmes, le focus reste sur le bouton ('+r2.prev.join()+')');
await p.keyboard.press('Enter');await tic(400);
r2=await red();
ok(r2.dt==='false'&&!r2.det&&r2.focus,'au clavier, Entrée le replie (focus gardé)');
await capture('chrono','reduite');
// Posée à la main : le calendrier reste en vue là où la grande carte le cachait ; rien ne déborde, nulle part. Ses rangées « Pays »
// et « Impact » (31 octobre 2026) partent par paliers : le titre et « Impact » d'abord (moins de trois lignes à la liste), puis
// « Pays » (moins de deux), puis le calendrier (pas une ligne entière) — seuils mesurés, trading.css.
const tailles=[[3,20],[3,28],[3,44],[3,60],[4,20],[4,44],[4,48],[4,66],[6,54],[8,48],[11,60],[11,66],[12,18],[12,36],[12,40],[12,60],[8,100]],TR=[];
for(const [w,h] of tailles){
  await poser('chrono',w,h);
  const m=await mes('chrono','.mt-ch','.mt-ch-c','.mt-ch-t b','.mt-cal','.mt-cal li:not(.mt-cal-now)','.mt-ch-a','.mt-ch-c','.mt-ch-m','.mt-cal-st','.mt-cal-flt','.mt-cal-pays','.mt-cal-imp');
  TR.push({w,h,m,l:await liste()});
}
const tx=TR.map(x=>x.w+'×'+x.h+' '+x.m.w+'×'+x.m.h+' carte '+un(x.m,0).h+(un(x.m,3).vu?' cal '+(x.l?x.l.lignes:0)+(un(x.m,8).vu?' avec titre':'')+(un(x.m,10).vu?' + pays':'')+(un(x.m,11).vu?' + impact':''):'')+' déb '+x.m.deb+' vide '+x.m.vide);
ok(TR.every(x=>x.m.deb<=2&&x.m.vide<=40&&un(x.m,1).vu&&un(x.m,1).dans&&un(x.m,2).vu&&un(x.m,2).dans),'carte réduite posée à la main : l’annonce et le compte à rebours toujours en vue, rien ne déborde, pas de grand vide ('+tx.join(' · ')+')');
const at=(w,h)=>TR.find(x=>x.w===w&&x.h===h);
ok(['4,44','3,44','12,40','6,54','8,48'].every(k=>{const x=at(...k.split(',').map(Number));return un(x.m,3).vu&&x.l&&x.l.lignes>=2&&!un(x.m,8).vu})
  &&at(4,66).l.lignes>=4&&un(at(4,66).m,10).vu&&at(12,60).l.lignes>=3&&at(8,100).l.lignes>=7&&[8,9,10,11].every(i=>un(at(8,100).m,i).vu),
  'le calendrier reste en vue dès 336 px de haut (304 dans un bloc large ; la grande carte le cachait sous 958 px), avec son titre et ses rangées Pays et Impact dans un grand bloc');
// Chaque palier tient sa promesse. Dans un bloc très large (12 colonnes), « Pays » et « Impact » partagent une ligne : « Impact » ne
// part qu'avec elle.
const palier=x=>{const cal=un(x.m,3).vu,titre=un(x.m,8).vu,flt=un(x.m,9).vu,pays=un(x.m,10).vu,imp=un(x.m,11).vu,n=x.l?x.l.lignes:0;
  return !cal?!flt&&!titre:n>=1&&flt===pays&&(!pays||n>=2&&un(x.m,10).dans)&&(!titre||n>=3)&&(x.w===12?imp===pays:imp===titre)};
ok(TR.every(palier),'chaque palier tient sa promesse : le titre et « Impact » seulement avec trois lignes ou plus à la liste, « Pays » avec deux ou plus, le calendrier avec une ligne au moins'
  +(TR.every(palier)?'':' — en défaut : '+TR.filter(x=>!palier(x)).map(x=>x.w+'×'+x.h).join(', ')));
ok(!un(at(3,28).m,3).vu&&!un(at(12,36).m,3).vu&&un(at(3,28).m,7).vu,'un bloc bas garde la carte seule, ses deux lignes');
ok(['3,20','4,20','12,18'].every(k=>{const x=at(...k.split(',').map(Number));return !un(x.m,7).vu&&!un(x.m,5).vu}),'un bloc tout petit : la carte n’a plus que sa première ligne, l’annonce et son compte à rebours ('+['3,20','4,20','12,18'].map(k=>un(at(...k.split(',').map(Number)).m,0).h+' px').join(', ')+')');
const W12=at(12,60).m;
ok(un(W12,0).h<=52&&Math.abs(un(W12,5).y-un(W12,6).y)<=20&&Math.abs(un(W12,7).y-un(W12,6).y)<=20&&un(W12,5).x<un(W12,6).x,'dans un bloc large, la carte tient sur une ligne ('+un(W12,0).h+' px) : l’annonce, son jour, « Comprendre » et « Détails », le compte à rebours au bout');
const W3=at(3,60).m;
ok(un(W3,0).h<=80&&un(at(3,60).m,3).vu,'dans un bloc étroit, sa deuxième ligne passe sur deux (carte de '+un(W3,0).h+' px) et le calendrier reste en vue');
await capture('chrono','reduite_large');
// Les rangées « Pays » et « Impact » côte à côte seulement quand tout tient sur une ligne, un jour où chaque pays a ses annonces
// (ajoutées le temps de la vérification, plus de dix pour la zone euro et le Royaume-Uni : des nombres à deux chiffres) : dans un
// bloc de 11 colonnes (~1 240 px de conteneur) elles s'empilent, dans un de 12 (~1 360 px) elles se partagent la ligne — chaque
// pays en vue les deux fois (trading.css : côte à côte dès 1 340 px).
await p.evaluate(()=>{const A=MT.agenda,j=(document.querySelector('#mt-b-chrono .mt-cj-d.on')||{dataset:{}}).dataset.j;window.__cote=A.faibles;const E=[];
  ['USD','EUR','GBP','JPY','CNY','CAD','CHF','AUD','NZD'].forEach((c,i)=>{for(let k=0;k<(c==='EUR'||c==='GBP'?11:1);k++)
    E.push({id:'essai-'+c+k,ts:Date.parse(j+'T0'+(1+i%8)+':'+String(10+k).padStart(2,'0')+':00Z'),pays:c,impact:'Low',titre:c+' Essai '+k,prevu:'',prec:''})});
  A.faibles=(A.faibles||[]).concat(E);mtRendreBloc('chrono')});
const cdc=[];
for(const w of [11,12]){
  await poser('chrono',w,100);
  cdc.push(await p.evaluate(w=>{const b=document.getElementById('mt-b-chrono'),s=getComputedStyle(b),rp=b.querySelector('.mt-cal-rail[data-r="p"]'),cs=getComputedStyle(rp),C=[...rp.querySelectorAll('.mt-cal-chip')];
    const P=b.querySelector('.mt-cal-pays').getBoundingClientRect(),I=b.querySelector('.mt-cal-imp').getBoundingClientRect(),z=C[C.length-1];
    return {w,larg:Math.round(b.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)),ligne:Math.abs(P.top-I.top)<2&&I.left>P.right-1,deb:rp.scrollWidth-rp.clientWidth,
      nat:Math.round(z.offsetLeft+z.offsetWidth-C[0].offsetLeft+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)),txt:C.map(c=>c.textContent.replace(/\s+/g,'')).join(' ')}},w));
}
await p.evaluate(()=>{MT.agenda.faibles=window.__cote;delete window.__cote;mtRendreBloc('chrono')});
ok(cdc[0].larg<1340&&!cdc[0].ligne&&cdc[0].deb<=1&&cdc[1].larg>=1340&&cdc[1].ligne&&cdc[1].deb<=1&&/EUR1\d/.test(cdc[0].txt)&&!/(JPY|CNY|CAD|CHF|AUD|NZD)( |$)/.test(cdc[0].txt),
  'les rangées « Pays » et « Impact » côte à côte seulement quand tout tient, un jour où chaque pays a ses annonces (« '+cdc[0].txt+' », '+cdc[0].nat
  +' px) : empilées dans un conteneur de '+cdc[0].larg+' px, côte à côte dans '+cdc[1].larg+' px, chaque pays en vue ('+cdc.map(x=>x.deb+' px').join(' et ')+' qui dépassent)');
// La liste qui défile s'ouvre sur « Maintenant » (l'annonce d'avant au-dessus) ; le haut s'efface en fondu.
await poser('chrono',4,48);
let L=await liste();
ok(L&&L.max>40&&L.st>0&&L.now&&['19:00','20:00'].includes(L.prem)&&L.dh,'la liste s’ouvre sur ce qui arrive : la ligne « Maintenant » et les annonces d’avant ('+L.prem+'), le haut en fondu ('+JSON.stringify(L)+')');
// Le trader la fait défiler : un redessin (le fil, toutes les 30 s), un autre jour puis le retour la laissent où il l'a mise.
await p.mouse.move(...await p.evaluate(()=>{const r=document.querySelector('#mt-b-chrono .mt-cal ul').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}));
await p.mouse.wheel(0,-2000);await tic(600);
L=await liste();
const enHaut=L.st===0&&L.prem==='11:40'&&!L.dh&&L.db;
await p.evaluate(()=>mtRendreBloc('chrono'));await tic(300);
const apres=await liste();
await p.click('#mt-b-chrono .mt-cj-d[data-j="2026-10-15"]');await tic(400);
const demain=await liste();
await p.click('#mt-b-chrono .mt-cj-d[data-j="2026-10-14"]');await tic(400);
const retour=await liste();
ok(enHaut&&apres.st===0&&apres.prem==='11:40'&&retour.st===0&&retour.prem==='11:40'&&(!demain||demain.st===0),
  'remontée à la main, la liste reste en haut après un redessin, un autre jour et le retour ('+[L,apres,retour].map(x=>x.st+'/'+x.prem).join(', ')+')');
// À la réouverture de la salle (le jour et la position oubliés), elle repart de « Maintenant ».
await p.evaluate(()=>{MT.cal.jour=null;MT.cal.pos=MT.cal.posJ=null;mtRendreBloc('chrono')});await tic(300);
L=await liste();
ok(L.now&&L.st>0&&L.dh,'une nouvelle visite repart de « Maintenant »');
// Agrandi au point de tout montrer, plus de défilement ni de fondu.
await poser('chrono',4,100);
L=await liste();
ok(L.max<=1&&!L.dh&&!L.db&&L.lignes>=8,'agrandi, toute la journée tient : plus de fondu ('+L.lignes+' lignes)');
// À minuit, « demain » devient « aujourd’hui » (sans recharger) ; à 8 h de l'annonce, la grande carte revient.
await poser('chrono',4,0);
maintenant=Date.parse('2026-10-14T21:59:58Z');await p.clock.pauseAt(maintenant);await tic(800);
await p.clock.runFor(8000);await p.waitForTimeout(200);
let r3=await red();
ok(r3.red&&r3.t==='Aujourd’hui à 14:30 · Prix à la production (PPI)'&&r3.jour==='2026-10-15','minuit passé : « '+r3.t+' », le calendrier passe au jeudi');
maintenant=Date.parse('2026-10-15T04:29:56Z');await p.clock.pauseAt(maintenant);await tic(800);
r3=await red();
ok(r3.red,'8 h 00 avant le PPI : encore réduite');
await p.clock.runFor(6000);await p.waitForTimeout(200);
r3=await red();
ok(!r3.red&&r3.grand&&r3.h>r1.h*2,'à 8 h de l’annonce, la grande carte revient d’elle-même ('+r3.h+' px)');

ok(await p.evaluate(()=>!document.querySelector('#mt [title]')),'aucune bulle title dans la salle');
ok(!natives.length,'aucune boîte native');
console.log(errs.length?errs.join('\n'):'NO ERRORS');if(errs.length)process.exitCode=1;
await fin();
