// Les comptes démo et les Objectifs (outils/demo/dm-obj.js, 18 octobre 2026), sur le trader de démonstration (SW_DONNEES +
// SW_PLUS, le vendredi 16 octobre 2026 à 15:20 de Paris) et ses comptes démo (DM_PLUS) :
// - le réel intact : la page (semaine et mois, Scalping et Swing), « Configurer » et chaque mesure sont les mêmes avant et
//   après l'arrivée des comptes démo (avant : la position copiée d3 sur son seul compte réel) ; la pastille du menu aussi ;
//   aucun sélecteur pour un membre sans compte démo ;
// - la démo juste : chaque objectif démo recalculé à part ici, sur les comptes démo eux-mêmes (P&L des séances, validés,
//   en cours, cramés, la portée d'une prop firm ; en Swing, le gain des positions démo et leurs frais, les positions, le
//   stop à l'entrée) ;
// - le sélecteur à la souris et au clavier (← → Début Fin, le focus suit), le choix gardé par page ; la bibliothèque de la vue
//   « Démo » (sans l'argent ni les financés, avec le P&L des séances ; en Swing, « Résultat ») ; un objectif créé en Démo
//   porte demo:true ; « Reprendre », la mesure par mesure et les suggestions de chaque vue ; régler un objectif démo depuis
//   la vue Réel ; un membre qui n'a que des comptes démo (Démo d'office) ; rien de natif, aucun title, rien qui déborde.
//   node demoobj.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {DM_PLUS,DM_SEUL} from './demodemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8871+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
// La souris quitte la page avant chaque capture (en haut, au milieu de la barre) : aucune bulle de survol sur l’image.
const shot=async(n,full=true)=>{await p.mouse.move(Math.round(W/2),0);await p.waitForTimeout(150);return p.screenshot({path:S+'shots/dmobj_'+n+'_'+W+'.png',fullPage:full})};
const pause=ms=>p.waitForTimeout(ms);
await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);

// La position copiée d3 de DM_PLUS, sur son seul compte réel : ce que le réel doit montrer, avec ou sans les comptes démo.
const D3_REEL=`(()=>{const d=getUserData();d.swing.positions.push({id:'d3',sym:'MNQ',sens:'long',qty:1,comptes:['APX-1-C'],entree:24700,date:'2026-10-09',heure:'15:50',stop:24500,stop0:24500,cibles:[25000],these:'Position copiée.',invalid:'',stops:[],ferme:{prix:24950,date:'2026-10-13',heure:'21:00',motif:'main'}});if(typeof swcSync==='function')swcSync(d)})()`;
// Les objectifs réels (Scalping et Swing), de cette semaine, de ce mois et de la semaine d'avant.
const BUTS=`(()=>{const d=getUserData(),L='2026-10-12',M='2026-10',P='2026-10-05',apex=firmGroupOf('Apex');
  const g=(id,period,key,label,source,dir,target,o)=>Object.assign({id,period,periodKey:key,label,source,firm:'',size:0,dir,target,current:0,log:{}},o||{});
  d.goals=[g('r1','week',L,'Payouts de la semaine','payout','up',1500),g('r6','week',L,'Pas d’écran après 22 h','manual','up',5,{log:{[L]:2}}),
    g('r2','month',M,'Net du mois','net','up',2000),g('r3','month',M,'Comptes en cours','active','up',10),g('r4','month',M,'Cramés','blown','down',2),
    g('r5','month',M,'Validés chez Apex','passed','up',1,{firm:apex}),g('rp','week',P,'Budget','expense','down',300),
    g('rs1','week',L,'Gain swing','sw-gain','up',1500,{mode:'swing'}),g('rs3','week',L,'Stop à l’entrée','sw-stop','up',100,{mode:'swing'}),
    g('rs2','month',M,'Positions clôturées','sw-nb','up',6,{mode:'swing'})];
})()`;
// Les objectifs démo (demo:true).
const BUTS_DEMO=`(()=>{const d=getUserData(),L='2026-10-12',M='2026-10',P='2026-10-05',apex=firmGroupOf('Apex');
  const g=(id,period,key,label,source,dir,target,o)=>Object.assign({id,period,periodKey:key,label,source,firm:'',size:0,dir,target,current:0,log:{},demo:true},o||{});
  d.goals.push(g('d1','week',L,'P&L de la semaine','pl','up',500),g('d2','month',M,'Challenges validés','passed','up',1),g('d3','month',M,'Comptes en cours','active','up',3),
    g('d4','month',M,'Cramés','blown','down',1),g('d5','month',M,'P&L chez Apex','pl','up',800,{firm:apex}),g('dp','week',P,'Validés de la semaine','passed','up',1),
    g('ds1','week',L,'Gain swing démo','sw-gain','up',300,{mode:'swing'}),g('ds4','week',L,'Stop à l’entrée démo','sw-stop','up',100,{mode:'swing'}),
    g('ds2','month',M,'Gain swing du mois','sw-gain','up',1000,{mode:'swing'}),g('ds3','month',M,'Positions démo','sw-nb','up',2,{mode:'swing'}));
})()`;
const RAZ=()=>p.evaluate(()=>{try{localStorage.removeItem('jd-demo')}catch(_){}DMO.ch=null});
// Le texte d'un hôte sans le sélecteur Réel · Démo (caché le temps de la lecture).
const txt=sel=>p.evaluate(s=>{const h=document.querySelector(s);if(!h)return '';const m=[...h.querySelectorAll('.jd-monde')];m.forEach(e=>e.style.display='none');
  const t=h.innerText;m.forEach(e=>e.style.display='');return t.replace(/\s+/g,' ').trim()},sel);
const vals=()=>p.evaluate(()=>Object.fromEntries(getUserData().goals.filter(g=>!g.demo).map(g=>[g.id,goalValue(g)])));
const cartes=()=>p.evaluate(()=>[...document.querySelectorAll('#obj .obj-grille .obj-carte[data-goal]')].map(c=>c.dataset.goal).sort().join(','));
const seg=()=>p.evaluate(()=>{const s=document.querySelector('#obj .jd-monde[data-page="obj"]');return s?{on:(s.querySelector('[aria-checked="true"]')||{}).dataset?.monde,
  foc:!!(document.activeElement&&s.contains(document.activeElement)&&document.activeElement.getAttribute('aria-checked')==='true'),
  h:Math.round(s.querySelector('button').getBoundingClientRect().height)}:null});
const page=async(mode)=>{await p.evaluate(m=>{jdModeChoisir(m,{sans:1});OBJ.per='week';selWeek=null;selMonth=null;switchView('goals')},mode);await pause(500)};
const lirePage=async()=>{const w=await txt('#obj');await p.evaluate(()=>objMode('month'));await pause(300);const m=await txt('#obj');await p.evaluate(()=>objMode('week'));await pause(250);return {w,m}};
const lireBiblio=async()=>{await p.evaluate(()=>objCfgOuvrir({ong:'biblio'}));await pause(300);const t=await txt('#obj-cfg');await p.evaluate(()=>objCfgFermer(true));await pause(150);return t};
const debord=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
const sansTitle=()=>p.evaluate(()=>[...document.querySelectorAll('[title]')].filter(e=>e.offsetParent&&!e.closest('svg')).map(e=>e.tagName+'.'+e.className).slice(0,4));

/* ══════════ 1. Le réel, sans compte démo ══════════ */
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(D3_REEL);await p.evaluate(BUTS);
await RAZ();
await page('scalping');
ok(await p.evaluate(()=>!document.querySelector('.jd-monde')),'sans compte démo : aucun sélecteur Réel · Démo');
const A={sc:await lirePage(),bib:await lireBiblio(),v:await vals(),nav:await p.evaluate(()=>document.getElementById('nav-goals').textContent)};
await page('swing');
A.sw=await lirePage();A.navSw=await p.evaluate(()=>document.getElementById('nav-goals').textContent);
await shot('avant');

/* ══════════ 2. Les comptes démo arrivent : le réel ne bouge pas ══════════ */
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(DM_PLUS);await p.evaluate(BUTS);await p.evaluate(BUTS_DEMO);
await RAZ();
await page('scalping');
let s=await seg();
ok(s&&s.on==='reel','le sélecteur Réel · Démo est dans le pupitre, sur « Réel » par défaut');
const B={sc:await lirePage(),bib:await lireBiblio(),v:await vals(),nav:await p.evaluate(()=>document.getElementById('nav-goals').textContent)};
ok(B.sc.w===A.sc.w,'Réel, la semaine : la page est la même qu’avant les comptes démo'+(B.sc.w===A.sc.w?'':' — avant : '+A.sc.w.slice(0,160)+' | après : '+B.sc.w.slice(0,160)));
ok(B.sc.m===A.sc.m,'Réel, le mois : la même page');
ok(B.bib===A.bib,'Réel : « Configurer » (la bibliothèque et ses valeurs) est le même');
ok(JSON.stringify(B.v)===JSON.stringify(A.v),'Réel : chaque mesure est la même '+JSON.stringify(B.v));
ok(B.nav===A.nav,'la pastille du menu compte les objectifs réels seulement ('+B.nav+')');
ok(await cartes()==='r1,r6','Réel, la semaine : les objectifs réels seulement ('+await cartes()+')');

/* ══════════ 3. La démo, recalculée à part ══════════ */
const ATT=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts,demos=Object.keys(A).filter(k=>A[k].demo),r2=v=>Math.round(v*100)/100,apex=firmGroupOf('Apex');
  const pl=(ks,de,a)=>{let s=0;ks.forEach(k=>['challenge','funded'].forEach(ph=>((A[k][ph]||{}).days||[]).forEach(j=>{if(j.sw)return;const x=String(j.date||'').slice(0,10);if(x>=de&&x<=a)s+=+j.pl||0})));return r2(s)};
  const dansOct=x=>String(x||'').slice(0,7)==='2026-10';
  // Le net d'une position sur un compte : le brut moins les commissions de la firme (aller-retour par contrat).
  const net=(q,k)=>{const dir=q.sens==='short'?-1:1,brut=r2((q.ferme.prix-q.entree)*dir*2*(q.qty||1));return r2(brut-r2(tvTauxB(tvBaremeDe(A[k]),{sym:q.sym},TV_FRAIS_DEFAUT)*(q.qty||1)))};
  const P=d.swing.positions, demoDe=q=>(q.comptes||[]).filter(k=>A[k]&&A[k].demo);
  const gain=(de,a)=>r2(P.filter(q=>q.ferme&&q.ferme.date>=de&&q.ferme.date<=a&&demoDe(q).length).reduce((s,q)=>s+demoDe(q).reduce((t,k)=>t+net(q,k),0),0));
  return {d1:pl(demos,'2026-10-12','2026-10-16'),d2:demos.filter(k=>dansOct(A[k].passedAt)).length,d3:demos.filter(k=>(A[k].state||'active')==='active').length,
    d4:demos.filter(k=>dansOct(A[k].blownAt)).length,d5:pl(demos.filter(k=>firmGroupOf(A[k].propFirm)===apex),'2026-10-01','2026-10-31'),
    ds1:gain('2026-10-12','2026-10-16'),ds2:gain('2026-10-01','2026-10-31'),ds3:P.filter(q=>q.ferme&&dansOct(q.ferme.date)&&demoDe(q).length).length,
    ds4:(()=>{const L=P.filter(q=>q.date>='2026-10-12'&&q.date<='2026-10-16'&&demoDe(q).length);return L.length?Math.round(L.filter(q=>q.stop0!=null).length/L.length*100):0})()};
});
const V=await p.evaluate(()=>Object.fromEntries(getUserData().goals.filter(g=>g.demo).map(g=>[g.id,Math.round(goalValue(g)*100)/100])));
ok(ATT.d1===630&&V.d1===ATT.d1,'P&L de tes séances démo, la semaine : '+V.d1+' (recalculé : '+ATT.d1+')');
ok(V.d2===ATT.d2&&ATT.d2===1,'challenges démo validés en octobre : '+V.d2);
ok(V.d3===ATT.d3&&ATT.d3===3,'comptes démo en cours : '+V.d3+' (le réel en compte '+B.v.r3+')');
ok(V.d4===ATT.d4&&ATT.d4===1,'comptes démo cramés en octobre : '+V.d4+' (le réel : '+B.v.r4+')');
ok(V.d5===ATT.d5&&ATT.d5===200,'P&L des comptes démo chez Apex en octobre : '+V.d5);
ok(V.ds1===ATT.ds1&&ATT.ds1>0,'Swing, le gain des positions démo de la semaine (d3, sa part démo, frais déduits) : '+V.ds1);
ok(V.ds2===ATT.ds2&&ATT.ds2>ATT.ds1,'Swing, le gain des positions démo du mois (d1 et d3) : '+V.ds2);
ok(V.ds3===ATT.ds3&&ATT.ds3===2,'Swing, les positions démo clôturées du mois : '+V.ds3);
ok(V.ds4===ATT.ds4&&ATT.ds4===100,'Swing, le stop à l’entrée des positions démo de la semaine : '+V.ds4+' %');

/* ══════════ 4. Le sélecteur : souris, clavier, le choix gardé ══════════ */
await p.click('#obj .jd-monde [data-monde="demo"]');await pause(400);
s=await seg();
ok(s.on==='demo'&&s.foc,'un clic sur « Démo » : la vue Démo, le focus reste sur le choix');
ok(await cartes()==='d1','Démo, la semaine : les objectifs démo seulement ('+await cartes()+')');
const c1=await p.evaluate(()=>{const c=document.querySelector('#obj .obj-carte[data-goal="d1"]');return {v:c.querySelector('.obj-c-v b').textContent,att:objF(goalSrc('pl'),goalValue(getUserData().goals.find(g=>g.id==='d1'))),
  pied:c.querySelector('footer span').textContent.trim(),nom:c.querySelector('.obj-c-t small').textContent}});
ok(c1.v===c1.att&&c1.v==='$630','la carte dit le P&L démo de la semaine : '+c1.v);
ok(c1.nom==='P&L de tes séances'&&/séances démo/.test(c1.pied),'sa mesure et d’où vient le chiffre (« '+c1.pied+' »)');
ok(await p.evaluate(()=>document.getElementById('nav-goals').textContent)===B.nav,'la pastille du menu reste celle des objectifs réels ('+B.nav+')');
const ch=await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-demo')||'{}'));
ok(ch.obj==='demo'&&ch.accueil==null,'le choix est gardé pour cette page seulement : '+JSON.stringify(ch));
await p.evaluate(()=>objMode('month'));await pause(300);
ok(await cartes()==='d2,d3,d4,d5','Démo, le mois : '+await cartes());
await shot('demo_mois');
await p.evaluate(()=>objMode('week'));await pause(250);
// Au clavier : ← → Début Fin, le choix et le focus suivent.
await p.focus('#obj .jd-monde [aria-checked="true"]');
await p.keyboard.press('ArrowLeft');await pause(300);
s=await seg();ok(s.on==='reel'&&s.foc&&await cartes()==='r1,r6','← : la vue Réel, le focus suit');
await p.keyboard.press('ArrowRight');await pause(300);
s=await seg();ok(s.on==='demo'&&s.foc&&await cartes()==='d1','→ : la vue Démo');
await p.keyboard.press('Home');await pause(300);
s=await seg();ok(s.on==='reel'&&s.foc,'Début : Réel');
await p.keyboard.press('End');await pause(300);
s=await seg();ok(s.on==='demo'&&s.foc,'Fin : Démo');
ok(!mobile||s.h>=40,'au téléphone, le sélecteur a des cibles de 40 px ('+s.h+' px)');

/* ══════════ 5. La vue Démo : la mesure par mesure, Reprendre, Configurer, les suggestions ══════════ */
const mes=()=>p.evaluate(()=>(document.getElementById('obj-mes')||{}).textContent||'');
let mm=await mes();
ok(/Challenges validés/.test(mm)&&!/Dépenses maximum/.test(mm),'la mesure par mesure : les objectifs démo des périodes closes seulement');
const rep=await p.evaluate(()=>{const b=document.querySelector('#obj .obj-btn.fin');return b?b.dataset.tip:''});
ok(rep==='Validés de la semaine','« Reprendre la semaine d’avant » : l’objectif démo d’avant ('+rep+')');
await p.click('#obj .obj-btn.fin');await pause(400);
const repris=await p.evaluate(()=>getUserData().goals.filter(g=>g.periodKey==='2026-10-12'&&g.source==='passed'&&g.period==='week').map(g=>({demo:!!g.demo,label:g.label})));
ok(repris.length===1&&repris[0].demo,'repris dans cette semaine, toujours démo');
ok((await cartes()).split(',').length===2,'il paraît dans la vue Démo ('+await cartes()+')');
// Configurer : la bibliothèque de la vue Démo.
await p.evaluate(()=>objCfgOuvrir({ong:'biblio'}));await pause(300);
const bib=await p.evaluate(()=>({sur:document.querySelector('#obj-cfg .cpa-sur').textContent,cats:[...document.querySelectorAll('#obj-cfg .obj-bc .cpa-lab')].map(e=>e.textContent.trim()),
  noms:[...document.querySelectorAll('#obj-cfg .obj-b b')].map(e=>e.textContent),intro:document.querySelector('#obj-cfg .obj-c-intro').textContent}));
ok(bib.sur==='Objectifs · Démo','« Configurer » dit la vue : '+bib.sur);
ok(!bib.noms.some(n=>/Payouts|Net réel|Dépenses|achetés|Financés/.test(n)),'la bibliothèque n’offre ni l’argent ni les financés : '+bib.noms.join(' · '));
ok(bib.noms.includes('P&L de tes séances')&&bib.cats[0]==='Résultat','elle offre le P&L de tes séances (« Résultat »)');
ok(/comptes démo/.test(bib.intro),'son intro parle de tes comptes démo');
await p.click('#obj-cfg .obj-b:has-text("Comptes cramés maximum")');await pause(300);
const chips=await p.evaluate(()=>[...document.querySelectorAll('#obj-cfg .obj-mes .cpa-chip')].map(b=>b.textContent.trim()));
ok(chips.length&&!chips.some(n=>/Payouts|Net réel|Dépenses|achetés|Financés/.test(n)),'les mesures des réglages aussi : '+chips.join(' · '));
await p.click('#obj-cfg .cpa-go');await pause(400);
const cree=await p.evaluate(()=>getUserData().goals.filter(g=>g.periodKey==='2026-10-12'&&g.source==='blown').map(g=>({demo:!!g.demo,per:g.period})));
ok(cree.length===1&&cree[0].demo&&cree[0].per==='week','un objectif créé en vue Démo porte demo:true');
ok((await cartes()).split(',').length===3,'il paraît dans la vue Démo');
// Les suggestions d'une période vide, de chaque vue.
await p.evaluate(()=>objDecaler(1));await pause(350);
const sgD=await p.evaluate(()=>(OBJ.sug||[]).map(x=>x.source));
ok(sgD.length===3&&sgD.every(x=>['pl','passed','discipline','noted','blown'].includes(x))&&sgD.includes('pl'),'Démo, une semaine vide : des suggestions d’entraînement ('+sgD.join(', ')+')');
const sousD=await p.evaluate(()=>document.querySelector('#obj .obj-s-t p').textContent);
ok(/depuis tes comptes démo et ta Discipline/.test(sousD),'le pupitre dit d’où viennent les mesures : « '+sousD+' »');
await p.click('#obj .jd-monde [data-monde="reel"]');await pause(350);
const sgR=await p.evaluate(()=>(OBJ.sug||[]).map(x=>x.source));
ok(sgR.includes('payout'),'Réel, la même semaine vide : les suggestions d’avant ('+sgR.join(', ')+')');
ok(/tes comptes, tes registres et ta Discipline/.test(await p.evaluate(()=>document.querySelector('#obj .obj-s-t p').textContent)),'Réel : la phrase d’avant');
mm=await mes();
ok(/Dépenses maximum/.test(mm)&&!/Challenges validés/.test(mm),'Réel, la mesure par mesure : les objectifs réels seulement');
await p.evaluate(()=>objAller('week','2026-10-12'));await pause(350);
ok(await cartes()==='r1,r6','la vue Réel ne voit ni l’objectif repris ni le nouveau');
// Régler un objectif démo depuis la vue Réel (une carte de l'accueil) : la page passe en Démo.
await p.evaluate(()=>objCfgOuvrir({id:'d2'}));await pause(350);
const rg=await p.evaluate(()=>({vue:jdMondeVue('obj'),sel:OBJ.cfg&&OBJ.cfg.sel,ong:OBJ.cfg&&OBJ.cfg.ong,sur:document.querySelector('#obj-cfg .cpa-sur').textContent}));
ok(rg.vue==='demo'&&rg.sel==='d2'&&rg.ong==='regler'&&/Démo/.test(rg.sur),'régler un objectif démo : la page passe en vue Démo, ses réglages s’ouvrent');
await p.evaluate(()=>objCfgFermer(true));await pause(200);

/* ══════════ 6. Le mode Swing ══════════ */
await page('swing');
ok(await cartes()==='ds1,ds4','Swing, Démo : les objectifs swing démo ('+await cartes()+')');
await p.evaluate(()=>objCfgOuvrir({ong:'biblio'}));await pause(300);
const bs=await p.evaluate(()=>({sur:document.querySelector('#obj-cfg .cpa-sur').textContent,cats:[...document.querySelectorAll('#obj-cfg .obj-bc .cpa-lab')].map(e=>e.textContent.trim()),
  noms:[...document.querySelectorAll('#obj-cfg .obj-b b')].map(e=>e.textContent)}));
ok(bs.sur==='Objectifs · Swing · Démo'&&bs.cats[0]==='Résultat'&&bs.noms.includes('Gain de tes positions'),'Swing, la bibliothèque de la vue Démo : « Résultat » (le gain et le R des positions) — '+bs.cats.join(', '));
await p.evaluate(()=>objCfgFermer(true));await pause(150);
await shot('swing_demo');
await p.click('#obj .jd-monde [data-monde="reel"]');await pause(350);
const swR=await lirePage();
ok(swR.w===A.sw.w&&swR.m===A.sw.m,'Swing, Réel : la page est la même qu’avant les comptes démo');
ok(await p.evaluate(()=>document.getElementById('nav-goals').textContent)===A.navSw,'Swing : la pastille du menu, les objectifs réels du swing');
await page('scalping');

/* ══════════ 7. Rien de natif, aucun title, rien qui déborde ══════════ */
await p.click('#obj .jd-monde [data-monde="demo"]');await pause(300);
ok(!(await debord()),'rien ne déborde');
const tt=await sansTitle();ok(!tt.length,'aucun title ('+tt.join(', ')+')');
await shot('demo');

/* ══════════ 8. Un membre qui n'a que des comptes démo : Démo d'office ══════════ */
await p.evaluate(DM_SEUL);await RAZ();
await p.evaluate(()=>{const d=getUserData();d.goals=[{id:'l1',period:'week',periodKey:'2026-10-12',label:'P&L',source:'pl',firm:'',size:0,dir:'up',target:300,current:0,log:{},demo:true}]});
await page('scalping');
s=await seg();
ok(s&&s.on==='demo','sans compte réel : la page s’ouvre sur « Démo »');
ok(await cartes()==='l1'&&await p.evaluate(()=>goalValue(getUserData().goals[0]))===370,'son objectif démo se mesure (P&L de la semaine : 460 − 90 = 370 $)');
await p.evaluate(()=>objDecaler(1));await pause(300);
const sgL=await p.evaluate(()=>(OBJ.sug||[]).map(x=>x.source));
ok(sgL.length===3&&sgL.every(x=>['pl','passed','discipline','noted','blown'].includes(x)),'ses suggestions sont celles de l’entraînement ('+sgL.join(', ')+')');
ok(!(await debord()),'rien ne déborde');
await shot('seul');
ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
