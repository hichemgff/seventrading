// La page de l'Empire (vue « empire », hôte #emp) : ouverte par le menu, un seul hôte data-casse="non" (la carte
// d'autrefois ne tourne pas derrière), le pupitre (niveau et titre lus sur le monde, barre d'XP, cinq instruments
// justes face aux données, ligne d'horizon : un édifice par compte), « Ce qui se construit » (chantiers, validés,
// financés, ruines), les missions (habitudes seulement, « Y aller »), les terres (somme des nets = payouts −
// dépenses), « À débloquer », la chronique (repliée puis toute), un clic ouvre le compte, « Entrer dans l'empire
// en 3D » appelle m3Ouvrir (puis le monde mdOuvrir), l'arrivée animée et rien en mouvement réduit, l'ancien thème
// garde sa carte, le compte neuf a son état vide ; rien ne déborde, aucune bulle title ni boîte native, cibles de
// 40 px au doigt, aucune erreur console.
//   node empire.mjs            (1440 × 900)
//   node empire.mjs 390 844    (téléphone)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8531+(W<700?1:0),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n,full=true)=>p.screenshot({path:S+'shots/emp_'+n+'_'+W+'.png',fullPage:full});
const deborde=()=>p.evaluate(()=>{const Wi=innerWidth, out=[], h=document.getElementById('emp').getBoundingClientRect();
  if(document.documentElement.scrollWidth>Wi+1)out.push('page '+document.documentElement.scrollWidth);
  document.querySelectorAll('#emp *').forEach(e=>{if(e.closest('[aria-hidden="true"],svg'))return;const r=e.getBoundingClientRect();if(!r.width)return;
    if(r.right>Math.min(Wi,h.right)+1||r.left<Math.max(0,h.left)-1)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)});
  return [...new Set(out)].slice(0,8)});
const reglesMaison=()=>p.evaluate(()=>({title:document.querySelectorAll('#emp [title]').length,natif:document.querySelectorAll('#emp select,#emp input[type=checkbox]').length,
  petits:innerWidth<700?[...document.querySelectorAll('#emp button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height<39.5}).map(b=>b.className+' '+b.getBoundingClientRect().height.toFixed(2)):[]}));

await empireGros(p);
// 1. Par le menu
await p.evaluate(()=>{switchView('home')});await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('.nav-item[data-view="empire"]').click());await p.waitForTimeout(250);
const arr=await p.evaluate(()=>({vue:currentView,entree:document.getElementById('emp').classList.contains('emp-entree'),
  hote:!!document.querySelector('#view-empire.active #emp[data-casse="non"] .emp-salle'),vieux:!!document.querySelector('.mapx-scene'),
  hostVide:!document.getElementById('emp-host').children.length,titre:getComputedStyle(document.querySelector('#view-empire .section-title')).display}));
ok(arr.vue==='empire'&&arr.hote,'le menu ouvre la vue, un seul hôte #emp (data-casse="non")');
ok(!arr.vieux&&arr.hostVide&&arr.titre==='none','la carte d’autrefois ne tourne pas derrière (#emp-host vide, ancien titre caché)');
ok(arr.entree,'l’arrivée s’anime (emp-entree)');
await p.waitForTimeout(2800);
await shot('haut',false);await shot('page');

// 2. Les chiffres face aux données
const R=await p.evaluate(()=>{
  const d=getUserData(), A=d.accounts, ks=Object.keys(A), ch=ks.filter(k=>A[k].phase!=='funded'), fu=ks.filter(k=>A[k].phase==='funded');
  const pass=ch.filter(k=>A[k].state==='passed').length, chB=ch.filter(k=>A[k].state==='blown').length;
  const F=mdFaits(d), N=mdNiveau(F);
  const exp={n:ks.length,chantier:ch.length-pass-chB,valide:pass,finance:fu.filter(k=>A[k].state!=='blown').length,ruine:ks.filter(k=>A[k].state==='blown').length,
    pay:Math.round(d.accounting.payouts.reduce((s,x)=>s+(+x.amount||0),0)),dep:Math.round(d.accounting.expenses.reduce((s,x)=>s+(+x.price||0),0)),
    seances:statsCalc().seances,taux:Math.round(pass/(pass+chB)*100),or:mdOr({F}).solde,niv:N.n,xp:N.xp,skins:MD_SKINS.length,skinsOk:MD_SKINS.filter(s=>s.ok(F)).length,
    titre:MD_SKINS.filter(s=>s.ok(F)).pop().nom,mis:MDM_DEF.filter(m=>m.p!=='monde').length,evts:mapxDonnees().evts.length};
  const num=t=>+String(t||'').replace(/[^\d−-]/g,'').replace('−','-');
  const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  return {exp,niv:num(q('#emp .emp-niv b').textContent),titre:q('#emp .emp-niv em').textContent,xp:num(q('#emp .emp-xp-l b').textContent),
    k:qa('#emp .emp-k').map(k=>num(k.querySelector('b').textContent)),cols:qa('#emp .emp-col strong').map(e=>num(e.textContent)),
    nets:qa('#emp .emp-te-net').map(e=>num(e.textContent)).reduce((a,b)=>a+b,0),terres:qa('#emp .emp-te').length,
    bats:qa('#emp .emp-bat').length,hMin:Math.min(...qa('#emp .emp-bat:not(.k-ruine)').map(e=>e.getBoundingClientRect().height)),payes:qa('#emp .emp-bat.paye').length,ruines:qa('#emp .emp-bat.k-ruine').length,
    skins:qa('#emp .emp-db-pas span').length,skinsOk:qa('#emp .emp-db-pas span.ok').length,mis:qa('#emp .emp-mi').length,
    chron:qa('#emp .emp-ch li').length,payVert:getComputedStyle(qa('#emp .emp-k b')[1]).color};
});
const E=R.exp;
ok(R.niv===E.niv&&R.titre===E.titre&&R.xp===E.xp,'niveau '+R.niv+' « '+R.titre+' », '+R.xp+' XP (mdNiveau, plus haut personnage débloqué)');
ok(R.k[0]===E.n&&R.k[1]===E.pay&&R.k[2]===E.seances&&R.k[3]===E.taux&&R.k[4]===E.or,'instruments : '+R.k.join(' · ')+' (attendu '+[E.n,E.pay,E.seances,E.taux,E.or].join(' · ')+')');
ok(R.payVert==='rgb(48, 209, 88)','le montant des payouts en vert plein (le vert d’Apple)');
ok(R.cols.join()===[E.chantier,E.valide,E.finance,E.ruine].join(),'ce qui se construit : '+R.cols.join(' / ')+' (chantiers, validés, financés, ruines)');
ok(R.bats===Math.min(140,E.n)&&R.ruines===E.ruine&&R.payes>0&&R.hMin>=30,'ligne d’horizon : '+R.bats+' édifices (au moins '+Math.round(R.hMin)+' px), '+R.ruines+' ruines, '+R.payes+' qui ont payé');
ok(R.terres===6&&R.nets===E.pay-E.dep,'tes terres : 6 prop firms, somme des nets '+R.nets+' = payouts − dépenses '+(E.pay-E.dep));
ok(R.skins===E.skins&&R.skinsOk===E.skinsOk,'à débloquer : '+R.skinsOk+' / '+R.skins+' personnages');
ok(R.mis===E.mis,'missions : '+R.mis+' habitudes (jour et semaine, pas celles du monde)');
ok(R.chron===8,'la chronique : 8 événements d’abord');

// 3. La chronique en entier, puis repliée
await p.evaluate(()=>document.querySelector('#emp [data-emp="chron"]').click());await p.waitForTimeout(300);
const c1=await p.evaluate(()=>document.querySelectorAll('#emp .emp-ch li').length);
await p.evaluate(()=>document.querySelector('#emp [data-emp="chron"]').click());await p.waitForTimeout(300);
const c2=await p.evaluate(()=>document.querySelectorAll('#emp .emp-ch li').length);
ok(c1===Math.min(60,E.evts)&&c2===8,'« Toute la chronique » : '+c1+' événements, « Replier » : '+c2);

// 4. Un clic ouvre le compte (édifice, ligne d'une colonne, chronique)
const ouvre=await p.evaluate(async()=>{
  const o=window.openAccountPage, vus=[];window.openAccountPage=n=>vus.push(n);
  const b=document.querySelector('#emp .emp-bat.k-chantier'), l=document.querySelector('#emp .emp-col.k-ruine .emp-li');
  const r={bat:b.dataset.cpt,li:l.dataset.cpt};
  b.click();r.ph1=currentPhase;switchView('empire');
  document.querySelector('#emp .emp-col.k-ruine .emp-li').click();switchView('empire');
  document.querySelector('#emp button.emp-ch-l').click();
  window.openAccountPage=o;switchView('empire');
  r.vus=vus;return r});
ok(ouvre.vus[0]===ouvre.bat&&ouvre.ph1==='challenge'&&ouvre.vus[1]===ouvre.li&&ouvre.vus.length===3,'un clic ouvre le compte : édifice, ligne des ruines, chronique ('+ouvre.vus.length+')');

// 5. « Entrer dans l'empire en 3D » : l'action principale, en verre doré ; elle appelle m3Ouvrir, qui ouvre le monde
const b3=await p.evaluate(()=>{const b=document.querySelector('#emp .emp-salle .emp-3d'), s=getComputedStyle(b);
  const o=window.m3Ouvrir;let n=0;window.m3Ouvrir=function(){n++};b.click();window.m3Ouvrir=o;
  const om=window.mdOuvrir;let m=0;window.mdOuvrir=function(){m++};b.click();window.mdOuvrir=om;
  return {n,m,txt:b.textContent.trim(),b1:b.classList.contains('emp-b1'),col:s.color,fond:s.backgroundImage}});
ok(b3.n===1&&b3.m===1&&b3.txt==='Entrer dans l’empire en 3D','« '+b3.txt+' » appelle m3Ouvrir, qui ouvre le monde (mdOuvrir)');
ok(b3.b1&&b3.col==='rgb(241, 219, 148)'&&/gradient/.test(b3.fond),'action principale en verre doré (texte or pâle, pas d’or plein)');

// 6. « Y aller » d'une mission
const ya=await p.evaluate(()=>{const b=document.querySelector('#emp [data-aller="eq"]');if(!b)return null;const o=window.ouvrirRituel;let n=0;window.ouvrirRituel=function(){n++};b.click();window.ouvrirRituel=o;return n});
ok(ya===1,'« Y aller » de l’équation ouvre l’équation du risque');

// 7. Rien ne déborde, règles de la maison
let d=await deborde();ok(!d.length,W+'×'+H+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
let rm=await reglesMaison();ok(!rm.title&&!rm.natif,'aucune bulle title, aucun menu ni case natifs');
if(W<700)ok(!rm.petits.length,'cibles d’au moins 40 px au doigt '+(rm.petits.length?JSON.stringify(rm.petits.slice(0,5)):''));

// 8. Mouvement réduit : aucune animation
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{switchView('home');switchView('empire')});await p.waitForTimeout(300);
const calme=await p.evaluate(()=>({entree:document.getElementById('emp').classList.contains('emp-entree'),
  anim:[...document.querySelectorAll('#emp *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&parseFloat(s.animationDuration)>0}).length,
  live:getComputedStyle(document.querySelector('#emp .emp-live'),'::after').animationName}));
ok(!calme.entree&&!calme.anim&&calme.live==='none','mouvement réduit : rien ne bouge '+JSON.stringify(calme));
await p.emulateMedia({reducedMotion:'no-preference'});

// 9. L'ancien thème garde sa carte, le nouveau revient
await p.evaluate(()=>jdDesign(false));await p.waitForTimeout(900);
const v1=await p.evaluate(()=>({carte:!!document.querySelector('#emp-host .mapx-scene'),emp:document.getElementById('emp').children.length,vis:getComputedStyle(document.getElementById('emp')).display}));
await p.evaluate(()=>jdDesign(true));await p.waitForTimeout(900);
const v2=await p.evaluate(()=>({salle:!!document.querySelector('#emp .emp-salle'),carte:!!document.querySelector('.mapx-scene'),host:document.getElementById('emp-host').children.length}));
ok(v1.carte&&!v1.emp&&v1.vis==='none','ancien thème : la carte d’autrefois, #emp vide et caché');
ok(v2.salle&&!v2.carte&&!v2.host,'retour au nouveau design : le pupitre revient, la carte s’arrête');

// 10. Un petit empire (8 comptes) : la ligne d'horizon reste lisible
await p.evaluate(()=>{const d=getUserData();window._emp_sauve=JSON.stringify(d);const A={};Object.keys(d.accounts).slice(0,8).forEach(k=>A[k]=d.accounts[k]);d.accounts=A;switchView('home');switchView('empire')});
await p.waitForTimeout(2600);
const pt=await p.evaluate(()=>({n:document.querySelectorAll('#emp .emp-bat').length,w:Math.round(document.querySelector('#emp .emp-bat').getBoundingClientRect().width)}));
ok(pt.n===8&&pt.w>=12,'petit empire : 8 édifices de '+pt.w+' px');
await shot('petit',false);

// 11. Le compte neuf : un état vide qui dit quoi faire
await p.evaluate(()=>{userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));switchView('home');switchView('empire')});
await p.waitForTimeout(2400);
const vide=await p.evaluate(async()=>{const q=s=>document.querySelector(s);
  const r={salle:!!q('#emp .emp-salle.vide'),ks:document.querySelectorAll('#emp .emp-k').length,cite:!!q('#emp-cite'),pas:document.querySelectorAll('#emp .emp-pa').length,
    niv:q('#emp .emp-niv b').textContent,b1:(q('#emp .emp-b1')||{}).textContent,d3:!!q('#emp .emp-b2.emp-3d'),hz:!!q('#emp .emp-hz.vide'),deb:!!q('#emp-deb')};
  const o=window.addAccount;let n=0;window.addAccount=function(){n++};q('#emp .emp-b1').click();await new Promise(f=>setTimeout(f,200));window.addAccount=o;r.ajout=n;r.vue=currentView;return r});
ok(vide.salle&&!vide.ks&&!vide.cite&&vide.pas===4&&vide.hz&&vide.deb,'compte neuf : pupitre vide, « Comment l’empire grandit » en 4 gestes, les personnages à débloquer');
ok(vide.niv==='1'&&/Ajouter un compte/.test(vide.b1)&&vide.d3&&vide.ajout===1,'compte neuf : niveau 1, « Ajouter un compte » (action principale) ouvre l’assistant, le 3D reste là');
await p.evaluate(()=>{try{closeModal()}catch(_){}document.querySelectorAll('.modal-overlay.active').forEach(m=>m.classList.remove('active'));switchView('empire')});await p.waitForTimeout(2400);
d=await deborde();ok(!d.length,'compte neuf : rien ne déborde '+(d.length?JSON.stringify(d):''));
rm=await reglesMaison();ok(!rm.title&&!rm.natif&&!rm.petits.length,'compte neuf : ni title ni natif'+(W<700?', cibles de 40 px':''));
await shot('vide');

ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
