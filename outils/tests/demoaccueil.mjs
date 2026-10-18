// Les comptes démo et le Tableau de bord (outils/demo/dm-accueil.js, 18 octobre 2026) : l'accueil du Scalping (#acc2) et le
// cockpit Swing (#sw), avec le sélecteur « Réel · Démo » (la page « accueil », un seul choix pour les deux modes), sur le
// trader de démonstration (SW_DONNEES + SW_PLUS, le vendredi 16 octobre 2026 à 15:20 de Paris) et ses comptes démo (DM_PLUS) :
// - le réel intact : le bandeau « Bonjour », l'accueil (sans le mois, celui du calendrier) et chaque bloc du cockpit sont les
//   mêmes avant et après l'arrivée des comptes démo (avant : la position copiée d3 sur son seul compte réel) ; aucun
//   sélecteur sans compte démo ;
// - la démo juste, recalculée à part : pas de trésor ; tes comptes démo en cours (sans filtre de phase, la pastille
//   « Démo », la section Démo de Mes comptes), leur P&L, leurs séances, les objectifs démo ; un compte démo libre (« Compte
//   libre », le symbole de la démo, « sans objectif » dans la course) ; dans le cockpit, la position démo seule, son latent,
//   le réalisé de la semaine et du mois, le journal, le stress test, « Où swinguer » (le compte libre sans règle de firme),
//   le voyant « Tes comptes », les week-ends, les 30 jours ;
// - le sélecteur à la souris et au clavier (← → Début Fin, le focus suit) dans les deux modes, le choix gardé par page,
//   « Tout voir » qui ouvre les Objectifs dans la même vue ; un membre qui n'a que des comptes démo (Démo d'office) ; rien
//   de natif, aucun title, rien qui déborde, aucune erreur.
//   node demoaccueil.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {DM_PLUS,DM_SEUL} from './demodemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8881+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
// La souris quitte la page avant chaque capture (en haut, au milieu de la barre) : aucune bulle de survol sur l’image.
const shot=async(n,full=true)=>{await p.mouse.move(Math.round(W/2),0);await p.waitForTimeout(150);return p.screenshot({path:S+'shots/dmacc_'+n+'_'+W+'.png',fullPage:full})};
const pause=ms=>p.waitForTimeout(ms);
await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);

const D3_REEL=`(()=>{const d=getUserData();d.swing.positions.push({id:'d3',sym:'MNQ',sens:'long',qty:1,comptes:['APX-1-C'],entree:24700,date:'2026-10-09',heure:'15:50',stop:24500,stop0:24500,cibles:[25000],these:'Position copiée.',invalid:'',stops:[],ferme:{prix:24950,date:'2026-10-13',heure:'21:00',motif:'main'}});if(typeof swcSync==='function')swcSync(d)})()`;
const BUTS=`(()=>{const d=getUserData(),L='2026-10-12',M='2026-10';
  const g=(id,period,key,label,source,dir,target,o)=>Object.assign({id,period,periodKey:key,label,source,firm:'',size:0,dir,target,current:0,log:{}},o||{});
  d.goals=[g('r1','week',L,'Payouts de la semaine','payout','up',1500),g('r3','month',M,'Comptes en cours','active','up',10),g('r4','month',M,'Cramés','blown','down',2),
    g('rs1','week',L,'Gain swing','sw-gain','up',1500,{mode:'swing'})];
})()`;
const BUTS_DEMO=`(()=>{const d=getUserData(),L='2026-10-12',M='2026-10';
  const g=(id,period,key,label,source,dir,target,o)=>Object.assign({id,period,periodKey:key,label,source,firm:'',size:0,dir,target,current:0,log:{},demo:true},o||{});
  d.goals.push(g('d1','week',L,'P&L de la semaine','pl','up',500),g('d2','month',M,'Challenges validés','passed','up',1),g('d3','month',M,'Comptes en cours','active','up',3),
    g('ds1','week',L,'Gain swing démo','sw-gain','up',300,{mode:'swing'}));
})()`;
const RAZ=()=>p.evaluate(()=>{try{localStorage.removeItem('jd-demo')}catch(_){}DMO.ch=null});
// Le texte d'un hôte sans le sélecteur Réel · Démo ni le mois (#kal-home, le calendrier : il suit la vue de son côté).
const txt=sel=>p.evaluate(s=>{const h=document.querySelector(s);if(!h)return '';const m=[...h.querySelectorAll('.jd-monde,#kal-home')];m.forEach(e=>e.style.display='none');
  const t=h.innerText;m.forEach(e=>e.style.display='');return t.replace(/\s+/g,' ').trim()},sel);
const BLOCS=['sw-salle','sw-plan','sw-pos','sw-stress','sw-cal','sw-we','sw-regles','sw-jr'];
const lireSw=async()=>{const o={};for(const b of BLOCS)o[b]=await txt('#'+b);return o};
const accueil=async(mode)=>{await p.evaluate(m=>{jdModeChoisir(m,{sans:1});switchView('home')},mode);await pause(mode==='swing'?1600:700)};
const seg=host=>p.evaluate(h=>{const s=document.querySelector(h+' .jd-monde[data-page="accueil"]');return s?{on:(s.querySelector('[aria-checked="true"]')||{}).dataset?.monde,
  foc:!!(document.activeElement&&s.contains(document.activeElement)&&document.activeElement.getAttribute('aria-checked')==='true'),
  h:Math.round(s.querySelector('button').getBoundingClientRect().height)}:null},host);
const comptes=()=>p.evaluate(()=>[...document.querySelectorAll('#acc2 .a2-cas .a2-ca[onclick*="openAccountPage"]')].map(b=>{const m=/openAccountPage\('([^']+)'\)/.exec(b.getAttribute('onclick'));return m?m[1]:''}).sort());
// Le bandeau « Bonjour » : ce qu'il dit (le salut, la date, la phrase, le net et son opération, les repères) — pas l'état du
// compteur animé du net, qui monte à l'arrivée.
const heros=()=>p.evaluate(()=>{const t=id=>{const e=document.getElementById(id);return e?e.innerText.replace(/\s+/g,' ').trim():''};
  return [t('home-hello'),t('home-date'),t('home-quote'),t('h-net-global-lbl'),(document.getElementById('h-net-global')||{dataset:{}}).dataset.net,t('h-net-global-sub'),t('h-ech'),t('h-net-per')].join(' | ')});
const debord=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
const sansTitle=()=>p.evaluate(()=>[...document.querySelectorAll('[title]')].filter(e=>e.offsetParent&&!e.closest('svg')).map(e=>e.tagName+'.'+e.className).slice(0,4));

/* ══════════ 1. Le réel, sans compte démo ══════════ */
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(D3_REEL);await p.evaluate(BUTS);
await RAZ();
await accueil('scalping');
ok(await p.evaluate(()=>!document.querySelector('.jd-monde')),'sans compte démo : aucun sélecteur sur l’accueil');
ok(await p.evaluate(()=>document.getElementById('acc2').firstElementChild.classList.contains('a2-tresor')),'sans compte démo : l’accueil d’avant (le trésor suit le bandeau)');
const A={hero:await heros(),acc:await txt('#acc2')};
await accueil('swing');
ok(await p.evaluate(()=>!document.querySelector('.jd-monde')),'sans compte démo : aucun sélecteur dans le cockpit');
A.sw=await lireSw();
await shot('avant_sw',false);

/* ══════════ 2. Les comptes démo arrivent : le réel ne bouge pas ══════════ */
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(DM_PLUS);await p.evaluate(BUTS);await p.evaluate(BUTS_DEMO);
await RAZ();
await accueil('scalping');
let s=await seg('#acc2');
ok(s&&s.on==='reel','le sélecteur Réel · Démo en tête de l’accueil, sur « Réel » par défaut');
ok(await p.evaluate(()=>document.getElementById('acc2').firstElementChild.classList.contains('a2-monde')),'il est en tête de #acc2, sous le bandeau « Bonjour »');
const B={hero:await heros(),acc:await txt('#acc2')};
ok(B.hero===A.hero,'le bandeau « Bonjour » ne bouge pas');
ok(B.acc===A.acc,'Réel : l’accueil est le même qu’avant les comptes démo'+(B.acc===A.acc?'':' — avant : '+A.acc.slice(0,200)+' | après : '+B.acc.slice(0,200)));
ok(!(await comptes()).some(k=>/APX-9|APX-7|TOP-9|APX-8|SIM-1/.test(k)),'Réel : aucun compte démo dans « Tes comptes en cours »');
await shot('reel');

/* ══════════ 3. L'accueil en Démo ══════════ */
const ATT=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts,demos=Object.keys(A).filter(k=>A[k].demo),act=demos.filter(k=>(A[k].state||'active')==='active');
  const plC=k=>{const a=A[k],ph=a.phase||'challenge';return ((a[ph]||{}).days||[]).reduce((s,j)=>s+(+j.pl||0),0)};
  const parJour={};demos.forEach(k=>{const a=A[k],ph=a.phase||'challenge';((a[ph]||{}).days||[]).forEach(j=>{if(j.sw)return;const x=String(j.date||'').slice(0,10);if(!x||x>todayISO()||!(+j.pl))return;parJour[x]=(parJour[x]||0)+(+j.pl)})});
  const jours=Object.keys(parJour).sort().slice(-30);
  return {act:act.slice().sort(),pl:a2M(Math.round(act.reduce((s,k)=>s+plC(k),0)),true),se:a2M(Math.round(jours.reduce((s,x)=>s+parJour[x],0)),true),nSe:jours.length};
});
await p.click('#acc2 .jd-monde [data-monde="demo"]');await pause(600);
s=await seg('#acc2');
ok(s.on==='demo'&&s.foc,'un clic sur « Démo » : la vue Démo, le focus reste sur le choix');
const D=await p.evaluate(()=>({tresor:!!document.querySelector('#acc2 .a2-tresor'),rail:!!document.querySelector('#acc2 .a2-cp-f'),
  titre:(document.querySelector('#a2-cp-t')||{}).textContent,pl:(document.querySelector('#acc2 .a2-comptes .a2-pu-net')||{}).textContent,
  pills:[...document.querySelectorAll('#acc2 .a2-cas .a2-ca[onclick*="openAccountPage"] .a2-ca-ph')].map(e=>e.textContent),
  phases:[...document.querySelectorAll('#acc2 .a2-cas .a2-ca[onclick*="openAccountPage"]')].map(b=>/openPhase\('(\w+)'\)/.exec(b.getAttribute('onclick'))[1]),
  ajout:(document.querySelector('#acc2 .a2-ca.ajout')||{}).textContent||'',se:(document.querySelector('#acc2 .a2-seances .a2-pu-net')||{}).textContent,
  seT:(document.querySelector('#a2-se-t')||{}).textContent,obj:[...document.querySelectorAll('#obj-acc .obj-carte[data-goal]')].map(c=>c.dataset.goal).sort().join(','),
  objT:(document.querySelector('#a2-ob-t')||{}).textContent}));
ok(!D.tresor,'Démo : pas de trésor (l’argent réel)');
ok(JSON.stringify(await comptes())===JSON.stringify(ATT.act),'Démo : tes comptes démo en cours ('+ATT.act.join(', ')+')');
ok(D.pills.length&&D.pills.every(t=>t==='Démo')&&D.phases.every(x=>x==='demo'),'chaque carte : la pastille « Démo », un clic ouvre la section Démo');
ok(!D.rail,'Démo : pas de filtre Tous / Challenges / Financés / Live');
ok(/Tes comptes démo en cours/.test(D.titre)&&D.pl===ATT.pl,'Démo : le P&L en cours de tes comptes démo, '+D.pl+' (recalculé : '+ATT.pl+')');
ok(/Ajouter un compte démo/.test(D.ajout),'la carte « Ajouter un compte démo »');
ok(/Tes séances démo/.test(D.seT)&&D.se===ATT.se,'Démo : tes séances démo, '+D.se+' sur '+ATT.nSe+' séances (recalculé : '+ATT.se+')');
ok(D.obj==='d1,d2,d3'&&/Tes objectifs démo/.test(D.objT),'Démo : les objectifs démo du Scalping ('+D.obj+')');
const heroD=await heros();let hi=0;while(hi<heroD.length&&heroD[hi]===A.hero[hi])hi++;
ok(heroD===A.hero,'Démo : le bandeau « Bonjour » ne bouge pas'+(heroD===A.hero?'':' — avant : …'+A.hero.slice(Math.max(0,hi-60),hi+80)+' | après : …'+heroD.slice(Math.max(0,hi-60),hi+80)));
const ch=await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-demo')||'{}'));
ok(ch.accueil==='demo'&&ch.obj==null,'le choix est gardé pour cette page seulement : '+JSON.stringify(ch));
// Un compte démo libre (sans prop firm) : « Compte libre » et le symbole de la démo, comme dans Mes comptes ; sans objectif, son pion le dit.
const LB=await p.evaluate(()=>{const b=document.querySelector('#acc2 .a2-cas .a2-ca[onclick*="SIM-1-C"]'),pi=[...document.querySelectorAll('#acc2 .a2-pion')].find(e=>/SIM-1-C/.test(e.getAttribute('onclick')));
  return {sous:b&&b.querySelector('.a2-ca-n em').textContent,lg:!!(b&&b.querySelector('.a2-ca-h .dmo-lg')),pion:pi&&pi.getAttribute('aria-label'),pl:!!(pi&&pi.querySelector('.dmo-lg'))}});
ok(LB.sous==='Compte libre · $100K'&&LB.lg,'un compte démo libre : « '+LB.sous+' » et le symbole de la démo');
ok(/· sans objectif$/.test(LB.pion||'')&&LB.pl,'sans objectif, son pion le dit (« '+LB.pion+' »)');
await shot('demo');
// Au clavier.
await p.focus('#acc2 .jd-monde [aria-checked="true"]');
await p.keyboard.press('ArrowLeft');await pause(500);
s=await seg('#acc2');ok(s.on==='reel'&&s.foc&&await p.evaluate(()=>!!document.querySelector('#acc2 .a2-tresor')),'← : la vue Réel (le trésor revient), le focus suit');
await p.keyboard.press('ArrowRight');await pause(500);
s=await seg('#acc2');ok(s.on==='demo'&&s.foc,'→ : la vue Démo');
await p.keyboard.press('Home');await pause(400);s=await seg('#acc2');ok(s.on==='reel'&&s.foc,'Début : Réel');
await p.keyboard.press('End');await pause(400);s=await seg('#acc2');ok(s.on==='demo'&&s.foc,'Fin : Démo');
ok(!mobile||s.h>=40,'au téléphone, des cibles de 40 px ('+s.h+' px)');
// Une carte : la section Démo de Mes comptes, puis le retour.
await p.evaluate(()=>{const b=document.querySelector('#acc2 .a2-cas .a2-ca[onclick*="APX-9-C"]');b.click()});await pause(600);
ok(await p.evaluate(()=>phaseVue()==='demo'&&currentView==='account'),'une carte ouvre le compte démo, dans la section Démo');
await accueil('scalping');
ok((await seg('#acc2')).on==='demo','revenu à l’accueil : toujours la vue Démo');
// « Ajouter un compte démo » : l'assistant en Démo.
await p.click('#acc2 .a2-ca.ajout');await pause(500);
ok(await p.evaluate(()=>wizState.type==='demo'&&phaseVue()==='demo'),'« Ajouter un compte démo » ouvre l’assistant en Démo');
await p.evaluate(()=>{closeSizePicker();switchView('home')});await pause(600);
// « Tout voir » : les Objectifs dans la même vue.
await p.click('#acc2 .a2-obj .a2-btn');await pause(600);
ok(await p.evaluate(()=>currentView==='goals'&&jdMondeVue('obj')==='demo'&&[...document.querySelectorAll('#obj .obj-grille .obj-carte[data-goal]')].every(c=>/^d/.test(c.dataset.goal))),'« Tout voir » : les Objectifs, dans la vue Démo');

/* ══════════ 4. Le cockpit Swing ══════════ */
await accueil('swing');
s=await seg('#sw');
ok(s&&s.on==='demo','le cockpit : le même choix (la page « accueil »), « Démo »');
ok(await p.evaluate(()=>!document.querySelector('#acc2 .jd-monde')),'un seul sélecteur dans la page (celui de l’accueil caché s’efface)');
const SWA=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts,P=d.swing.positions,dm=q=>(q.comptes||[]).filter(k=>A[k]&&A[k].demo).length;
  const ouv=P.filter(q=>!q.ferme&&dm(q)), ferm=P.filter(q=>q.ferme&&dm(q));
  const c=swCours(ouv[0]), lat=ouv.reduce((s,q)=>{const cc=swCours(q);return s+(cc.p-q.entree)*(q.sens==='short'?-1:1)*2*(q.qty||1)*dm(q)},0);
  const brut=(de,a)=>ferm.filter(q=>q.ferme.date>=de&&q.ferme.date<=a).reduce((s,q)=>s+(q.ferme.prix-q.entree)*(q.sens==='short'?-1:1)*2*(q.qty||1)*dm(q),0);
  const noms=Object.keys(A).filter(k=>A[k].demo&&A[k].state!=='passed'&&A[k].state!=='blown').map(k=>nomCompte(A[k])).sort();
  return {ouv:ouv.map(q=>'sw-p-'+q.id),lat:swUsd(lat,true),semaine:swUsd(brut('2026-10-12','2026-10-18'),true),mois:swUsd(brut('2026-10-01','2026-10-16'),true),nF:ferm.length,
    tot:swUsd(ferm.reduce((s,q)=>s+(q.ferme.prix-q.entree)*(q.sens==='short'?-1:1)*2*(q.qty||1)*dm(q),0),true),noms,cpt:nomCompte(A[ouv[0].comptes.filter(k=>A[k].demo)[0]])};
});
const X=await p.evaluate(()=>({pos:[...document.querySelectorAll('#sw-pos .sw-p')].map(e=>e.id),lat:(document.querySelector('#sw-salle .sw-s-n')||{}).textContent,
  ks:[...document.querySelectorAll('#sw-salle .sw-s-ks .sw-k')].map(k=>k.querySelector('b').textContent),
  jr:document.querySelectorAll('#sw-jr .sw-jl li').length,jrTot:[...document.querySelectorAll('#sw-jr .sw-ks4 .sw-k')].map(k=>k.textContent).find(t=>/Au total/.test(t))||'',
  stress:[...document.querySelectorAll('#sw-stress .sw-sc-c .sw-sc-n b')].map(b=>b.textContent),
  regles:[...document.querySelectorAll('#sw-regles .sw-rg-c .sw-rg-cn b')].map(b=>b.textContent).sort(),
  vo:([...document.querySelectorAll('#sw-plan .sw-vo')].find(v=>/Tes comptes/.test(v.textContent))||{}).textContent||'',
  we:[...document.querySelectorAll('#sw-we .sw-hi-s b')].map(b=>b.textContent),cal:(document.querySelector('#sw-cal .sw-pied')||{}).textContent||''}));
ok(JSON.stringify(X.pos)===JSON.stringify(SWA.ouv),'Démo : tes positions démo seulement ('+X.pos.join(', ')+')');
ok(X.lat===SWA.lat,'Démo : le latent de la position démo, '+X.lat+' (recalculé : '+SWA.lat+')');
ok(X.ks[1]===SWA.semaine&&X.ks[2]===SWA.mois,'Démo : le réalisé de la semaine '+X.ks[1]+' et du mois '+X.ks[2]+' (la part démo de d3, et d1)');
ok(X.jr===SWA.nF&&X.jrTot.indexOf(SWA.tot)>=0,'Démo : le journal, '+X.jr+' positions clôturées, '+SWA.tot+' au total');
ok(X.stress.length===1&&X.stress[0]===SWA.cpt,'Démo : le stress test, le compte démo de la position ('+X.stress.join(', ')+')');
ok(JSON.stringify(X.regles)===JSON.stringify(SWA.noms),'Démo : « Où swinguer », tes comptes démo actifs ('+X.regles.join(', ')+')');
ok(X.vo.indexOf(SWA.cpt)>=0,'Démo : le voyant « Tes comptes » lit le compte démo exposé');
ok(X.we.length===1&&X.we[0]==='MNQ','Démo : les week-ends, le stop de la position démo');
ok(/1 position ouverte/.test(X.cal),'Démo : les 30 jours, « 1 position ouverte les traversera »');
const RG=await p.evaluate(()=>[...document.querySelectorAll('#sw-regles .sw-rg-h b')].map(b=>b.textContent+' | '+b.nextElementSibling.textContent));
ok(RG.includes('Compte libre | Ton simulateur : pas de règle de firme')&&!RG.some(t=>/^—/.test(t)),'« Où swinguer » : le compte démo libre sous « Compte libre », sans règle de firme ('+RG.join(' · ')+')');
await shot('swing_demo',false);
// Au clavier, dans le cockpit.
await p.focus('#sw .jd-monde [aria-checked="true"]');
await p.keyboard.press('ArrowLeft');await pause(500);
s=await seg('#sw');
ok(s.on==='reel'&&s.foc,'← : le cockpit en Réel, le focus suit');
ok(JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('#sw-pos .sw-p')].map(e=>e.id)))===JSON.stringify(['sw-p-p1','sw-p-p2','sw-p-p3','sw-p-p4']),'Réel : les positions réelles et hors compte');
const R=await lireSw();
const diff=BLOCS.filter(b=>R[b]!==A.sw[b]);
ok(!diff.length,'Réel : chaque bloc du cockpit est le même qu’avant les comptes démo'+(diff.length?' — différent : '+diff.join(', ')+' · avant : '+A.sw[diff[0]].slice(0,240)+' | après : '+R[diff[0]].slice(0,240):''));
await p.keyboard.press('ArrowRight');await pause(500);
s=await seg('#sw');ok(s.on==='demo'&&s.foc,'→ : le cockpit en Démo');
ok(!mobile||s.h>=40,'au téléphone, des cibles de 40 px ('+s.h+' px)');
ok(!(await debord()),'le cockpit : rien ne déborde');
const tt=await sansTitle();ok(!tt.length,'aucun title ('+tt.join(', ')+')');
await accueil('scalping');
ok((await seg('#acc2')).on==='demo'&&await p.evaluate(()=>!document.querySelector('#acc2 .a2-tresor')),'de retour au Scalping : l’accueil en Démo (le même choix)');
ok(!(await debord()),'l’accueil : rien ne déborde');

/* ══════════ 5. Un membre qui n'a que des comptes démo : Démo d'office ══════════ */
await p.evaluate(DM_SEUL);await RAZ();
await accueil('scalping');
s=await seg('#acc2');
ok(s&&s.on==='demo','sans compte réel : l’accueil s’ouvre sur « Démo »');
ok(await p.evaluate(()=>!document.querySelector('#acc2 .a2-tresor'))&&JSON.stringify(await comptes())==='["APX-1-C","SIM-1-C"]','ses comptes démo, pas de trésor');
ok(!(await debord()),'rien ne déborde');
await shot('seul');
ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
