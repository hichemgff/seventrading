// La page de l'Empire (vue « empire », hôte #emp), au style d'Apple : ouverte par le menu, un seul hôte data-casse="non"
// (la carte d'autrefois ne tourne pas derrière), la carte héros (le niveau dans l'anneau d'XP, le titre lus sur le monde,
// l'XP, l'âge, « Entrer dans l'empire en 3D » en capsule teintée d'or), cinq tuiles justes face aux données (payouts en
// vert), la ligne d'horizon (une barre pleine par compte, autant que la largeur en permet), « Ce qui se construit »
// (chantiers, validés, financés, ruines ; « Afficher les N autres »), les missions (habitudes seulement, « Y aller »), les
// terres (somme des nets = payouts − dépenses), « À débloquer », la chronique (repliée puis toute, pages de calendrier) ;
// rien du décor d'avant (mot géant, lueur, liseré, sol, bordure verte ou rouge, barre translucide) ; un clic ouvre le
// compte, « Entrer dans l'empire en 3D » appelle m3Ouvrir (puis le monde mdOuvrir), l'arrivée animée et rien en mouvement
// réduit, l'ancien thème garde sa carte, le compte neuf a son état vide ; rien ne déborde, aucune bulle title ni boîte
// native, cibles de 40 px au doigt, aucune erreur console.
//   node empire.mjs            (1440 × 900)
//   node empire.mjs 390 844    (téléphone ; aussi 1280 800 et 360 740)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8531+W%53,W,H,false);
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
// Le décor d'avant ne revient pas : ni mot géant, ni lueur, ni liseré, ni sol, ni bordure verte ou rouge, ni barre translucide.
const decor=()=>p.evaluate(()=>{const out=[];const coul=t=>[...String(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)].map(m=>({r:+m[1],g:+m[2],b:+m[3],a:m[4]==null?1:+m[4]}));
  const vif=c=>c.a>.05&&((c.g>150&&c.r<120&&c.b<140)||(c.r>200&&c.g<110&&c.b<110));
  document.querySelectorAll('#emp *').forEach(e=>{const s=getComputedStyle(e), r=e.getBoundingClientRect();if(!r.width||s.display==='none')return;
    const nom=(e.className&&String(e.className.baseVal!=null?e.className.baseVal:e.className).split(' ')[0])||e.tagName;
    if(parseFloat(s.fontSize)>=52)out.push('mot géant '+nom);
    if(/radial-gradient/.test(s.backgroundImage))out.push('lueur '+nom);
    if(/perspective/.test(s.transform)||/(^|\s)(sol|halo|rayon)(\s|$)/.test(String(e.className)))out.push('décor '+nom);
    ['Top','Right','Bottom','Left'].forEach(k=>{if(parseFloat(s['border'+k+'Width'])>=.8&&s['border'+k+'Style']!=='none'&&coul(s['border'+k+'Color']).some(vif))out.push('bordure '+nom)});
    if(!(e instanceof SVGElement)&&!(e.textContent||'').trim()&&(r.width<=34||r.height<=34)){const b=coul(s.backgroundColor)[0];if(b&&vif(b)&&b.a<.88)out.push('barre translucide '+nom)}
    for(const ps of ['::before','::after']){const t=getComputedStyle(e,ps);if(t.content==='none')continue;const h=parseFloat(t.height)||0;
      if(h>0&&h<=3.5&&coul(t.backgroundColor).some(vif))out.push('liseré '+nom+ps)}});
  return [...new Set(out)].slice(0,8)});

await empireGros(p);
// 1. Par le menu
await p.evaluate(()=>{switchView('home')});await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('.nav-item[data-view="empire"]').click());await p.waitForTimeout(250);
const arr=await p.evaluate(()=>({vue:currentView,entree:document.getElementById('emp').classList.contains('emp-entree'),
  hote:!!document.querySelector('#view-empire.active #emp[data-casse="non"] #emp-salle.emp-hero'),vieux:!!document.querySelector('.mapx-scene'),
  hostVide:!document.getElementById('emp-host').children.length,titre:getComputedStyle(document.querySelector('#view-empire .section-title')).display,
  h1:(document.querySelector('#emp .emp-tete h1')||{}).textContent}));
ok(arr.vue==='empire'&&arr.hote&&arr.h1==='Empire','le menu ouvre la vue, un seul hôte #emp (data-casse="non"), le grand titre « Empire »');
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
    seances:statsCalc().seances,taux:Math.round(pass/(pass+chB)*100),or:mdOr({F}).solde,niv:N.n,xp:N.xp,p:N.p,skins:MD_SKINS.length,skinsOk:MD_SKINS.filter(s=>s.ok(F)).length,
    titre:MD_SKINS.filter(s=>s.ok(F)).pop().nom,mis:MDM_DEF.filter(m=>m.p!=='monde').length,evts:mapxDonnees().evts.length};
  const num=t=>+String(t||'').replace(/[^\d−-]/g,'').replace('−','-');
  const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  const an=q('#emp-salle .ap-an circle.ap-an-v');
  return {exp,niv:num(q('#emp .emp-niv b').textContent),titre:q('#emp .emp-titre').textContent,xp:num(q('#emp .emp-xp b').textContent),
    anneau:!!an,dash:an?parseFloat(an.getAttribute('stroke-dasharray')):null,
    k:qa('#emp .emp-k-v').map(e=>num(e.textContent)),cols:qa('#emp-cite .emp-gr-n').slice(1).map(e=>num(e.textContent)),
    nets:qa('#emp .emp-te-v b').map(e=>num(e.textContent)).reduce((a,b)=>a+b,0),terres:qa('#emp .emp-te').length,
    bats:qa('#emp .emp-bat').length,cap:EMP.cap,hMin:Math.min(...qa('#emp .emp-bat:not(.s-r)').map(e=>e.getBoundingClientRect().height)),
    payes:qa('#emp .emp-bat.s-v').length,ruines:qa('#emp .emp-bat.s-r').length,note:(q('#emp-cite .ap-gr-t .emp-gr-n')||{}).textContent,
    fondV:getComputedStyle(q('#emp .emp-bat.s-v')).backgroundColor,fondR:getComputedStyle(q('#emp .emp-bat.s-r')).backgroundColor,fondC:getComputedStyle(q('#emp .emp-bat.s-c')).backgroundColor,
    skins:qa('#emp .emp-db-pas > .emp-pe').length,skinsOk:qa('#emp .emp-db-pas > .emp-pe.ok').length,mis:qa('#emp .emp-mi').length,
    chron:qa('#emp .emp-ch li').length,dates:qa('#emp .emp-ch .ap-date').length,payVert:getComputedStyle(qa('#emp .emp-k-v')[1]).color,
    netVert:getComputedStyle(q('#emp .emp-te-v b.hausse')).color,listes:qa('#emp-cite .emp-gr .emp-li').length};
});
const E=R.exp;
ok(R.niv===E.niv&&R.titre===E.titre&&R.xp===E.xp,'niveau '+R.niv+' « '+R.titre+' », '+R.xp+' XP (mdNiveau, plus haut personnage débloqué)');
ok(R.anneau&&Math.abs(R.dash-E.p*100)<.5,'le niveau dans l’anneau d’XP (apAnneau : '+Math.round(R.dash)+' % vers le niveau suivant)');
ok(R.k[0]===E.n&&R.k[1]===E.pay&&R.k[2]===E.seances&&R.k[3]===E.taux&&R.k[4]===E.or,'tuiles : '+R.k.join(' · ')+' (attendu '+[E.n,E.pay,E.seances,E.taux,E.or].join(' · ')+')');
ok(R.payVert==='rgb(48, 209, 88)'&&R.netVert==='rgb(48, 209, 88)','le montant des payouts et un net positif en vert plein (le vert d’Apple)');
ok(R.cols.join()===[E.chantier,E.valide,E.finance,E.ruine].join()&&R.listes===16,'ce qui se construit : '+R.cols.join(' / ')+' (chantiers, validés, financés, ruines), 4 lignes chacune');
const nB=Math.min(R.cap,E.n);
ok(R.bats===nB&&R.payes>0&&R.ruines>0&&R.hMin>=30&&(nB<E.n?/derniers sur/.test(R.note):true),'ligne d’horizon : '+R.bats+' barres (la largeur en permet '+R.cap+'), au moins '+Math.round(R.hMin)+' px, '+R.ruines+' ruines, '+R.payes+' validés ou payés'+(nB<E.n?' — « '+R.note+' »':''));
ok(R.fondV==='rgb(48, 209, 88)'&&R.fondR==='rgb(255, 69, 58)'&&R.fondC==='rgb(44, 44, 46)','barres pleines : validé ou payé en vert, ruine en rouge, chantier sur sa piste opaque');
ok(R.terres===6&&R.nets===E.pay-E.dep,'tes terres : 6 prop firms, somme des nets '+R.nets+' = payouts − dépenses '+(E.pay-E.dep));
ok(R.skins===E.skins&&R.skinsOk===E.skinsOk,'à débloquer : '+R.skinsOk+' / '+R.skins+' personnages');
ok(R.mis===E.mis,'missions : '+R.mis+' habitudes (jour et semaine, pas celles du monde)');
ok(R.chron===8&&R.dates===8,'la chronique : 8 événements d’abord, chacun sur sa page de calendrier');
let dc=await decor();ok(!dc.length,'rien du décor d’avant (mot géant, lueur, liseré, sol, bordure verte ou rouge, barre translucide) '+(dc.length?JSON.stringify(dc):''));

// 3. La chronique en entier, puis repliée ; une liste de « Ce qui se construit » dépliée, puis repliée (le focus reste)
await p.evaluate(()=>document.querySelector('#emp [data-emp="chron"]').click());await p.waitForTimeout(300);
const c1=await p.evaluate(()=>document.querySelectorAll('#emp .emp-ch li').length);
await p.evaluate(()=>document.querySelector('#emp [data-emp="chron"]').click());await p.waitForTimeout(300);
const c2=await p.evaluate(()=>document.querySelectorAll('#emp .emp-ch li').length);
ok(c1===Math.min(60,E.evts)&&c2===8,'« Toute la chronique » : '+c1+' événements, « Réduire » : '+c2);
const li=await p.evaluate(async()=>{const b=document.querySelector('#emp [data-emp="l-ruine"]');b.focus();b.click();await new Promise(f=>setTimeout(f,150));
  const n1=document.querySelectorAll('#emp-l-ruine .emp-li').length, f1=document.activeElement&&document.activeElement.dataset.emp, ex=document.querySelector('#emp [data-emp="l-ruine"]').getAttribute('aria-expanded');
  document.querySelector('#emp [data-emp="l-ruine"]').click();await new Promise(f=>setTimeout(f,150));
  return {n1,f1,ex,n2:document.querySelectorAll('#emp-l-ruine .emp-li').length}});
ok(li.n1===E.ruine&&li.ex==='true'&&li.n2===4&&li.f1==='l-ruine','les ruines : « Afficher les autres » montre les '+li.n1+', « Réduire » revient à '+li.n2+', le focus reste sur la ligne');

// 4. Un clic ouvre le compte (barre de la ligne d'horizon, ligne d'une liste, chronique)
const ouvre=await p.evaluate(async()=>{
  const o=window.openAccountPage, vus=[];window.openAccountPage=n=>vus.push(n);
  const b=document.querySelector('#emp .emp-bat.s-c'), l=document.querySelector('#emp-l-ruine .emp-li');
  const r={bat:b.dataset.cpt,li:l.dataset.cpt};
  b.click();r.ph1=currentPhase;switchView('empire');
  document.querySelector('#emp-l-ruine .emp-li').click();switchView('empire');
  document.querySelector('#emp button.emp-ch-l').click();
  window.openAccountPage=o;switchView('empire');
  r.vus=vus;return r});
ok(ouvre.vus[0]===ouvre.bat&&ouvre.ph1==='challenge'&&ouvre.vus[1]===ouvre.li&&ouvre.vus.length===3,'un clic ouvre le compte : barre, ligne des ruines, chronique ('+ouvre.vus.length+')');

// 5. « Entrer dans l'empire en 3D » : l'action principale, en capsule teintée d'or ; elle appelle m3Ouvrir, qui ouvre le monde
const b3=await p.evaluate(()=>{const b=document.querySelector('#emp #emp-salle .emp-3d'), s=getComputedStyle(b);
  const o=window.m3Ouvrir;let n=0;window.m3Ouvrir=function(){n++};b.click();window.m3Ouvrir=o;
  const om=window.mdOuvrir;let m=0;window.mdOuvrir=function(){m++};b.click();window.mdOuvrir=om;
  const b2=document.querySelector('#emp #emp-salle .emp-b2'), s2=getComputedStyle(b2);
  return {n,m,txt:b.textContent.trim(),b1:b.classList.contains('emp-b1'),col:s.color,fond:s.backgroundImage,rayon:s.borderTopLeftRadius,h:b.getBoundingClientRect().height,
    b2:b2.textContent.trim(),col2:s2.color,fond2:s2.backgroundColor}});
ok(b3.n===1&&b3.m===1&&b3.txt==='Entrer dans l’empire en 3D','« '+b3.txt+' » appelle m3Ouvrir, qui ouvre le monde (mdOuvrir)');
ok(b3.b1&&b3.col==='rgb(241, 219, 148)'&&/gradient/.test(b3.fond)&&parseFloat(b3.rayon)>=20&&b3.h>=40,'action principale en capsule teintée d’or (texte or pâle, pas d’or plein)');
ok(b3.b2==='Mes comptes'&&b3.col2==='rgb(255, 255, 255)','« Mes comptes » en capsule de verre ('+b3.fond2+')');

// 6. « Y aller » d'une mission
const ya=await p.evaluate(()=>{const b=document.querySelector('#emp [data-aller="eq"]');if(!b)return null;const o=window.ouvrirRituel;let n=0;window.ouvrirRituel=function(){n++};b.click();window.ouvrirRituel=o;
  return {n,t:b.tagName,txt:b.textContent.includes('Y aller')}});
ok(ya&&ya.n===1&&ya.t==='BUTTON'&&ya.txt,'« Y aller » de l’équation (la ligne entière) ouvre l’équation du risque');

// 7. Rien ne déborde, règles de la maison
let d=await deborde();ok(!d.length,W+'×'+H+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
let rm=await reglesMaison();ok(!rm.title&&!rm.natif,'aucune bulle title, aucun menu ni case natifs');
if(W<700)ok(!rm.petits.length,'cibles d’au moins 40 px au doigt '+(rm.petits.length?JSON.stringify(rm.petits.slice(0,5)):''));

// 8. Mouvement réduit : aucune animation (ni l'arrivée, ni les anneaux, ni les pistes, ni les barres)
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{switchView('home');switchView('empire')});await p.waitForTimeout(300);
const calme=await p.evaluate(()=>({entree:document.getElementById('emp').classList.contains('emp-entree'),
  anim:[...document.querySelectorAll('#emp *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&parseFloat(s.animationDuration)>0}).length}));
ok(!calme.entree&&!calme.anim,'mouvement réduit : rien ne bouge '+JSON.stringify(calme));
await p.emulateMedia({reducedMotion:'no-preference'});

// 9. L'ancien thème garde sa carte, le nouveau revient
await p.evaluate(()=>jdDesign(false));await p.waitForTimeout(900);
const v1=await p.evaluate(()=>({carte:!!document.querySelector('#emp-host .mapx-scene'),emp:document.getElementById('emp').children.length,vis:getComputedStyle(document.getElementById('emp')).display}));
await p.evaluate(()=>jdDesign(true));await p.waitForTimeout(900);
const v2=await p.evaluate(()=>({hero:!!document.querySelector('#emp .emp-hero'),carte:!!document.querySelector('.mapx-scene'),host:document.getElementById('emp-host').children.length}));
ok(v1.carte&&!v1.emp&&v1.vis==='none','ancien thème : la carte d’autrefois, #emp vide et caché');
ok(v2.hero&&!v2.carte&&!v2.host,'retour au nouveau design : la page revient, la carte s’arrête');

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
  const r={hero:!!q('#emp .emp-hero.vide'),ks:document.querySelectorAll('#emp .emp-k').length,cite:!!q('#emp-cite'),pas:document.querySelectorAll('#emp .emp-pa').length,
    niv:q('#emp .emp-niv b').textContent,b1:(q('#emp .emp-b1')||{}).textContent,d3:!!q('#emp .emp-b2.emp-3d'),hz:document.querySelectorAll('#emp .emp-bat').length,deb:!!q('#emp-deb')};
  const o=window.addAccount;let n=0;window.addAccount=function(){n++};q('#emp .emp-b1').click();await new Promise(f=>setTimeout(f,200));window.addAccount=o;r.ajout=n;r.vue=currentView;return r});
ok(vide.hero&&!vide.ks&&!vide.cite&&vide.pas===4&&!vide.hz&&vide.deb,'compte neuf : la carte héros, « Comment l’empire grandit » en 4 gestes, les personnages à débloquer');
ok(vide.niv==='1'&&/Ajouter un compte/.test(vide.b1)&&vide.d3&&vide.ajout===1,'compte neuf : niveau 1, « Ajouter un compte » (action principale) ouvre l’assistant, le 3D reste là');
await p.evaluate(()=>{try{closeModal()}catch(_){}document.querySelectorAll('.modal-overlay.active').forEach(m=>m.classList.remove('active'));switchView('empire')});await p.waitForTimeout(2400);
d=await deborde();ok(!d.length,'compte neuf : rien ne déborde '+(d.length?JSON.stringify(d):''));
rm=await reglesMaison();ok(!rm.title&&!rm.natif&&!rm.petits.length,'compte neuf : ni title ni natif'+(W<700?', cibles de 40 px':''));
dc=await decor();ok(!dc.length,'compte neuf : rien du décor d’avant '+(dc.length?JSON.stringify(dc):''));
await shot('vide');

ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
