// La page « Cycles » (vue sim) au style d'Apple, plus simple et plus digeste (31 octobre 2026) : ouverte par le menu, la barre
// collante (#cy2-dock, dans #sim-hero en display:contents : le sommaire « Ton cycle · Prop firms · Ta cagnotte · Tous tes
// cycles » au pouce gris qui suit la lecture, et le total du cycle, rangé tant que le grand total du pupitre se voit) ; l'ordre
// des blocs (le cycle, les prop firms, la cagnotte, tous tes cycles) ; le pupitre (total qui compte, ≈ en euros et la durée
// des abonnements à côté, « N comptes chez M prop firms », « Qui le paie », « Où va l'argent » en segments et en puces, « L'addition »
// repliable en ticket qui tombe juste) ; le panier (− / + / ×, le focus reste sur le geste) ; « Scinder ou fusionner » replié ;
// les prop firms (« Tes prop firms » ouvertes, figées pendant la visite, « Les autres » repliées, la recherche, Échap) ; une
// carte d'Apple neutre par firme (formules en rail ou liste maison, tailles au prix du comparateur en vert, code promo en verre
// doré) ; « Tous tes cycles » et l'état d'une tranche ; la forme simplifiée (bulles data-tip lues par un lecteur d'écran) ;
// renommer, supprimer, vider en fenêtres maison ; l'état vide ; rien ne déborde, aucune bulle title ni case native, cibles de
// 40 px au doigt ; rien ne bouge en mouvement réduit ; l'ancien thème garde son rendu ; aucune erreur. Lignes MESURE.
//   node cycles.mjs            (1440 × 900)
//   node cycles.mjs 390 844    (téléphone ; aussi 1280 800, 360 740 ; JD_CLAIR=1 devant pour le mode clair)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900, CLAIR=process.env.JD_CLAIR==='1';
const {p,errs,fin}=await ouvrir(8590+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
// une capture n'est pas un contrôle : sous une forte charge, la page entière à 1 440 (10 000 px de haut, flous compris) peut dépasser
// le délai — on le dit, et les contrôles qui suivent s'exécutent quand même
const shot=(n,full=true)=>p.screenshot({path:S+'shots/cy2_'+n+'_'+W+(CLAIR?'_clair':'')+'.png',fullPage:full,timeout:full?90000:30000})
  .catch(e=>console.log('(capture '+n+' non prise : '+String(e.message).split('\n')[0]+')'));
const attendre=(f,arg,ms=5000)=>p.waitForFunction(f,arg,{timeout:ms}).then(()=>true).catch(()=>false);
// le défilement doit être posé avant de mesurer (une machine chargée peut encore défiler)
const posee=()=>p.evaluate(()=>new Promise(r=>{let y=scrollY,n=0,k=0;const t=setInterval(()=>{if(scrollY===y)n++;else{n=0;y=scrollY}if(n>=3||++k>40){clearInterval(t);r()}},100)}));
const deborde=()=>p.evaluate(()=>{const Wi=innerWidth, out=[], v=document.getElementById('view-sim'), h=v.querySelector('.container').getBoundingClientRect();
  if(document.documentElement.scrollWidth>Wi+1)out.push('page '+document.documentElement.scrollWidth);
  const coupe=e=>{for(let a=e.parentElement;a&&a!==v;a=a.parentElement){const s=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(s.overflowX))return true}return false};
  v.querySelectorAll('*').forEach(e=>{if(e.closest('[aria-hidden="true"],svg'))return;const r=e.getBoundingClientRect();if(!r.width||coupe(e))return;
    if(r.right>Math.min(Wi,h.right)+1||r.left<Math.max(0,h.left)-1)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)});
  return [...new Set(out)].slice(0,8)});
const reglesMaison=()=>p.evaluate(()=>{const v=document.getElementById('view-sim');
  const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'};
  return {title:v.querySelectorAll('[title]').length,
    natif:[...v.querySelectorAll('select')].filter(s=>!s.classList.contains('jd-sel')).length+[...v.querySelectorAll('input[type=checkbox],input[type=number]')].filter(vis).length,
    petits:innerWidth<860?[...v.querySelectorAll('button,a[href]')].filter(vis).filter(b=>{const r=b.getBoundingClientRect();return r.height<39.5||r.width<39.5}).map(b=>(b.className||b.tagName)+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)).slice(0,6):[]}});
const C=()=>p.evaluate(()=>{const K=panierCalc();return {net:K.net,brut:K.brut,ht:K.ht,tva:K.tva,comptes:K.comptes,lignes:K.lignes.length,mois:K.P.mois,nom:K.P.nom,id:K.P.id,
  firmes:[...new Set(K.lignes.map(x=>x.f.nom))].length,fmt:simFmt(K.net)}});
// le défilement doux du sommaire peut tarder à partir sur une machine très chargée (sonde du 31 octobre 2026 : un seul scrollTo
// demandé, aucun défilement concurrent, rien d'animé pendant 2 s) : on attend que la partie visée arrive sous la barre, 10 s au plus
const arrivee=id=>attendre(i=>{const e=document.getElementById(i);return !!e&&Math.abs(e.getBoundingClientRect().top-cy2DockBas())<=34},id,10000);
const cur=()=>p.evaluate(()=>{const b=document.querySelector('#cy2-dock [aria-current="true"]');return b?b.getAttribute('data-nav'):''});

await empireGros(p);
// Un plan de trois cycles : le premier garni (Apex, Take Profit Trader, Lucid, Topstep), les deux autres plus courts.
await p.evaluate(()=>{
  const d=ensureSimShape(getUserData()), cat=d.catalogue;
  const k=f=>Object.keys(cat).find(x=>cat[x].cpf&&cat[x].cpf.f===f);
  const o=(kk,i)=>cat[kk].offres[Math.min(i,cat[kk].offres.length-1)].id;
  const ka=k('apex'),kt=k('tpt'),kl=k('lucid'),kb=k('bulenox'),ks=k('topstep');
  const P=d.cycles.liste[0];
  P.lignes=[{id:'l1',firm:ka,offre:o(ka,1),n:3,resets:0,actives:1},{id:'l2',firm:kt,offre:o(kt,0),n:2,resets:0,actives:0},
    {id:'l3',firm:kl,offre:o(kl,2),n:1,resets:0,actives:0},{id:'l4',firm:ks,offre:o(ks,0),n:2,resets:0,actives:0}];
  P.mois=2;
  d.cycles.liste.push({id:'c2',nom:'Cycle 2',mois:1,tva:20,lignes:[{id:'l5',firm:kb,offre:o(kb,1),n:4,resets:0,actives:0},{id:'l6',firm:ka,offre:o(ka,0),n:1,resets:0,actives:0}]});
  d.cycles.liste.push({id:'c3',nom:'Cycle de novembre',mois:1,tva:20,lignes:[{id:'l7',firm:kl,offre:o(kl,0),n:5,resets:0,actives:0}]});
  d.cycles.actif=P.id;
  window.saveUserData=async x=>{userDataCache=x};
});

// 1. Par le menu : la barre collante, le sommaire, l'ordre des blocs
await p.evaluate(()=>{switchView('home')});await p.waitForTimeout(500);
await p.evaluate(()=>{const n=document.querySelector('.nav-item[data-view="sim"]');n.click()});await p.waitForTimeout(250);
const arr=await p.evaluate(()=>{const q=s=>document.querySelector(s), v=q('#view-sim'), hero=q('#sim-hero'), dock=q('#cy2-dock'), nav=q('#cy2-dock nav.cy2-somm');
  const bs=[...document.querySelectorAll('#cy2-dock .cy2-somm [data-nav]')];
  return {vue:currentView,on:v.classList.contains('cy2-on'),anim:v.classList.contains('cy2-anim'),
    salle:!!q('#view-sim.active #sim-hero #cy2-salle[data-casse="non"]'),
    titres:[...document.querySelectorAll('#view-sim>.container>.section-title,#view-sim>.container>.st-leg')].every(e=>getComputedStyle(e).display==='none'),
    v1:[...document.querySelectorAll('#view-sim .sim-v1')].every(e=>getComputedStyle(e).display==='none')&&!q('#view-sim .spn,#view-sim .pf2,#view-sim .sim-tot'),
    contents:getComputedStyle(hero).display,pos:dock?getComputedStyle(dock).position:'',
    place:!!dock&&dock.parentElement===hero&&!!dock.previousElementSibling&&dock.previousElementSibling.classList.contains('cy2-tete'),
    nav:nav?nav.getAttribute('aria-label'):'',somm:bs.map(b=>(b.querySelector('.cy2-somm-l')||{}).textContent),ctrl:bs.every(b=>!!document.getElementById(b.getAttribute('aria-controls'))),
    // le nom de chaque partie est le libellé qu'on voit (WCAG 2.5.3) : ni aria-label, ni libellé caché aux lecteurs d'écran
    vus:bs.map(b=>b.innerText.trim()),nomVu:bs.every(b=>!b.hasAttribute('aria-label')&&!b.querySelector('[aria-hidden]')),
    regions:['cy2-annonce','cy2-pf-n'].every(id=>{const a=document.getElementById(id);return a&&a.getAttribute('aria-live')==='polite'&&!a.closest('#sim-hero,#sim-cartes,#sim-recap')})}});
ok(arr.vue==='sim'&&arr.on&&arr.salle,'le menu ouvre Cycles : le pupitre #cy2-salle (data-casse="non") dans #sim-hero');
ok(arr.titres&&arr.v1,'les titres d’origine et le rendu d’autrefois sont cachés (.sim-v1, plus de .spn ni de .pf2)');
ok(arr.anim,'l’arrivée s’anime (cy2-anim)');
ok(arr.contents==='contents'&&arr.place&&arr.pos==='sticky','la barre collante : #cy2-dock juste après l’en-tête, dans #sim-hero en display:contents, position sticky');
ok(arr.nav==='Les parties de la page'&&arr.somm.join(' · ')==='Ton cycle · Prop firms · Ta cagnotte · Tous tes cycles'&&arr.ctrl,'le sommaire (noms longs, aria-controls) : '+arr.somm.join(' · '));
ok(arr.nomVu&&arr.vus.join(' · ')===(W<=640?'Cycle · Firmes · Cagnotte · Tous':arr.somm.join(' · ')),'le nom de chaque partie est le libellé vu, sans aria-label : '+arr.vus.join(' · '));
ok(arr.regions,'deux régions polies (#cy2-annonce, #cy2-pf-n) posées hors des hôtes redessinés');
await p.waitForTimeout(3200);
await attendre(()=>{const d=document.getElementById('cy2-dock'), t=d&&d.querySelector('.cy2-dock-tot');return !!t&&d.classList.contains('cy2-tot-vu')&&getComputedStyle(t).visibility==='hidden'},null,6000);
const ord=await p.evaluate(()=>{const y=s=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top+scrollY):NaN};
  const d=document.getElementById('cy2-dock'), b=document.querySelector('#cy2-dock [aria-current="true"]');
  return {ys:['#cy2-salle','#cy2-pf-h','#sim-cartes','#rv','#cy2-plan'].map(y),haut:Math.round(document.getElementById('cy2-salle').getBoundingClientRect().top),H:innerHeight,
    cur:b?(b.querySelector('.cy2-somm-l')||{}).textContent:'',totVu:d.classList.contains('cy2-tot-vu'),totVis:getComputedStyle(d.querySelector('.cy2-dock-tot')).visibility,
    dockH:d.querySelector('.cy2-dock-b').offsetHeight}});
ok(ord.ys.every((v,i,a)=>!i||v>a[i-1]),'l’ordre : le cycle, les prop firms, leurs cartes, la cagnotte, tous tes cycles '+JSON.stringify(ord.ys));
ok(ord.haut<ord.H*.45,'le pupitre du cycle au premier écran (haut à '+ord.haut+' px, < 45 % de '+ord.H+')');
ok(ord.cur==='Ton cycle','le sommaire marque « Ton cycle » (aria-current)');
ok(ord.totVu&&ord.totVis==='hidden','le total de la barre se range tant que le grand total du pupitre se voit (jamais deux fois à l’écran)');
if(W<860)ok(ord.dockH<=64,'au téléphone, la barre tient sur une rangée ('+ord.dockH+' px)');
await shot('haut',false);
// La barre d'une tablette à une fenêtre étroite (641 à 1 024 px ; passes à l'ordinateur) : le sommaire garde ses noms longs en
// entier — rien de coupé dans son défilement, que le contrôle « rien ne déborde » ne voit pas — et la barre tient sur une rangée
if(W>=1280){
  const LG=[];
  for(const w of [1024,900,768,700,641]){
    await p.setViewportSize({width:w,height:H});await p.waitForTimeout(400);
    LG.push(await p.evaluate(w=>{const d=document.getElementById('cy2-dock'), n=d.querySelector('.cy2-somm');
      return {w,sw:n.scrollWidth,cw:n.clientWidth,h:d.querySelector('.cy2-dock-b').offsetHeight,noms:[...n.querySelectorAll('[data-nav]')].map(b=>b.innerText.trim()).join(' · ')}},w));
  }
  await p.setViewportSize({width:W,height:H});await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);
  await attendre(()=>document.getElementById('cy2-dock').classList.contains('cy2-tot-vu'),null,6000);
  ok(LG.every(x=>x.sw<=x.cw+1&&x.h<=64&&x.noms==='Ton cycle · Prop firms · Ta cagnotte · Tous tes cycles'),'de 641 à 1 024 px, le sommaire tient en entier sur une rangée '+LG.map(x=>x.w+':'+x.sw+'/'+x.cw).join(' '));
}

// 2. MESURE : la hauteur de la page, les chiffres du premier écran
const ME=await p.evaluate(()=>{const v=document.getElementById('view-sim'), nums=[], numsP=[];
  const dans=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>0};
  const marche=x=>{for(const c of x.childNodes){if(c.nodeType===3){const t=c.textContent.trim();if(t&&c.parentElement&&dans(c.parentElement)){const m=t.match(/[$€]?\d[\d,.\s\u00A0]*(\s?[%K€])?/g);if(m){nums.push(...m);if(!c.parentElement.closest('#cy2-pan'))numsP.push(...m)}}}
    else if(c.nodeType===1){const cs=getComputedStyle(c);if(cs.display==='none'||cs.visibility==='hidden'||c.hidden||c.classList.contains('cy2-sr')||c.getAttribute('aria-hidden')==='true')continue;marche(c)}}};
  marche(v);
  return {page:document.documentElement.scrollHeight,n:nums.length,nP:numsP.length}});
ok(ME.nP<=20,'premier écran : '+ME.nP+' chiffres dans le cycle (≤ 20), '+ME.n+' avec le haut du panier');

// 3. La forme simplifiée : ce qui explique ou redit passe dans une bulle, et reste lu par un lecteur d'écran
const FS=await p.evaluate(()=>{const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  const cache=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width<=1&&r.height<=1};
  const n=t=>String(t||'').replace(/[\s\u00A0\u202F]+/g,' ').trim();
  const vis=el=>{const out=[];const marche=x=>{for(const c of x.childNodes){if(c.nodeType===3){if(c.textContent.trim())out.push(c.textContent)}else if(c.nodeType===1){
    const cs=getComputedStyle(c);if(cs.display==='none'||cs.visibility==='hidden'||c.hidden||c.classList.contains('cy2-sr'))continue;marche(c)}}};if(el)marche(el);return n(out.join(''))};
  const tip=e=>e?n(e.getAttribute('data-tip')):'';
  const sr=e=>{const s=e&&e.parentElement&&e.parentElement.querySelector(':scope>.cy2-sr');return s?n(s.textContent):''};
  const cartes=qa('#sim-cartes .cy2-f').filter(c=>c.querySelector('.cy2-f-pu'));
  const couv=q('#cy2-salle .rv-couv>.cy2-lab'), tes=q('#cy2-pf-gt b');
  return {h1:tip(q('#sim-hero .cy2-tete h1')),p:cache(q('#sim-hero .cy2-tete p.cy2-sr')),pT:n((q('#sim-hero .cy2-tete p')||{}).textContent),
    pfEm:vis(q('#cy2-pf-h em')),pfH:tip(q('#cy2-pf-h h2')),nG:simGroupes(getUserData().catalogue).length,
    notes:cartes.map(c=>({sr:cache(c.querySelector('.cy2-f-note')),t:n((c.querySelector('.cy2-f-note')||{}).textContent),tip:tip(c.querySelector('.cy2-f-pu b'))})),
    notesVues:qa('#sim-cartes .cy2-f-note').filter(e=>!cache(e)&&!e.closest('.cy2-f-info')).length,
    calc:cartes.filter(c=>c.querySelector('.cy2-f-calc.vide')).map(c=>({sr:cache(c.querySelector('.cy2-f-calc.vide')),tip:tip(c.querySelector('.cy2-q.grand button.p'))})),
    aucun:qa('#sim-cartes .cy2-f-chips i').filter(i=>/Aucun compte/.test(i.textContent)).map(cache),
    couv:tip(couv),couvSr:sr(couv),tes:tip(tes),tesSr:sr(tes),
    recapH:tip(q('#cy2-plan h2')),recapSr:cache(q('#cy2-plan .cy2-st-t em')),recapT:n((q('#cy2-plan .cy2-st-t em')||{}).textContent),
    dockLab:(q('#cy2-dock .cy2-dock-tot')||{getAttribute:()=>''}).getAttribute('aria-label'),
    vu:vis(document.getElementById('view-sim'))}});
ok(/^Compose tes vagues d’achats, une à une/.test(FS.h1)&&FS.p&&FS.h1===FS.pT,'la phrase de la page : dans la bulle du titre « Cycles », lue par un lecteur d’écran');
ok(FS.pfEm===FS.nG+' firmes'&&/prix du comparateur/.test(FS.pfH),'les prop firms : « '+FS.pfEm+' » en vue, le reste dans la bulle du titre');
ok(FS.notes.length>5&&FS.notes.every(x=>x.sr&&x.tip===x.t)&&!FS.notesVues,'d’où vient le prix de chaque carte : dans la bulle du prix (« '+(FS.notes[0]||{}).t+' »), lu par un lecteur d’écran');
ok(FS.calc.length>3&&FS.calc.every(x=>x.sr&&x.tip==='Ajoute un compte de cette taille au cycle'),'« Monte la quantité… » : dans la bulle du + ('+FS.calc.length+' cartes), lu par un lecteur d’écran');
ok(FS.aucun.length>0&&FS.aucun.every(Boolean),'« Aucun compte chez elle » (que « 0 compte en cours » dit déjà) : lu par un lecteur d’écran seulement');
ok(/^Ta cagnotte, c’est la part de tes payouts mise de côté/.test(FS.couv)&&FS.couv===FS.couvSr,'« Qui le paie » : ce qu’est la cagnotte dans sa bulle, lu par un lecteur d’écran');
ok(FS.tes==='Celles de ce cycle, celles où tu as des comptes et celles du plan proposé'&&FS.tes===FS.tesSr,'« Tes prop firms » : ce qu’elles sont dans la bulle du titre');
ok(/^Chaque cycle garde ses comptes de son côté/.test(FS.recapH)&&FS.recapSr&&FS.recapH===FS.recapT,'« Tous tes cycles » : sa phrase dans la bulle du titre');
ok(/^Cycle 1 : 8 comptes, \$[\d,.]+ — revenir au cycle$/.test(FS.dockLab),'le total de la barre se lit en entier : « '+FS.dockLab+' »');
for(const t of ['Compose tes vagues','Prix du comparateur','Monte la quantité','ce que tu détiens déjà','Chaque cycle garde','Aucun compte chez elle','Ta cagnotte, c’est la part','Celles de ce cycle','Une vague à la fois'])
  ok(!FS.vu.includes(t),'hors de la vue : « '+t+' »');
await p.hover('#sim-hero .cy2-tete h1');await p.waitForTimeout(250);
ok(await p.evaluate(t=>{const b=document.querySelector('.cpf-tip.on');return !!b&&b.textContent.replace(/[\s\u00A0]+/g,' ').trim()===t},FS.h1),'au survol du titre, la bulle dit la phrase de la page');
await p.mouse.move(2,2);
console.log('MESURE page Cycles '+W+'×'+H+' : '+ME.page+' px de haut, '+FS.vu.length+' caractères en vue, '+ME.n+' chiffres au premier écran ('+ME.nP+' dans le cycle), pupitre à '+ord.haut+' px, barre de '+ord.dockH+' px');

// 4. Le pupitre face aux données
let c=await C();
const R=await p.evaluate(()=>{const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  const K=panierCalc(), taux=Number(((getUserData().before30)||{}).taux)||B30_TAUX_DEFAUT;
  const puces=qa('#cy2-salle .cy2-co-c').map(e=>({k:e.getAttribute('data-k'),v:parseFloat(e.getAttribute('data-v')),tip:e.getAttribute('data-tip'),logo:!!e.querySelector('.cy2-co-lo .jd-flogo,.cy2-co-lo img')}));
  return {tot:q('#cy2-salle .cy2-s-tot').textContent,totCol:getComputedStyle(q('#cy2-salle .cy2-s-tot')).color,eur:q('#cy2-salle .cy2-s-eur').textContent.replace(/\s+/g,' '),eurAtt:eurC(K.net/taux),
    mois:!!q('#cy2-salle .cy2-s-eur .cy2-q-mois[role=group][aria-label="Durée des abonnements"] [data-cy="mois:p"]'),
    sous:q('#cy2-salle .cy2-s-sous').textContent,mot:q('#cy2-salle .cy2-s-mot').textContent,lab:q('#cy2-salle .cy2-s-lab').textContent,spec:qa('#cy2-salle .cy2-spec i').length,puces,
    lg:(q('#cy2-salle .cy2-co>.cy2-lab')||{}).textContent,
    pills:qa('#cy2-salle .cyc-tabs .cyc-t').map(b=>b.querySelector('b').textContent+'|'+b.classList.contains('on')+'|'+b.querySelector('em').textContent),
    pillsAtt:getUserData().cycles.liste.map(x=>{const k=panierCalc(x);return k.comptes?simFmt(k.net):'vide'}),
    eco:(q('#cy2-salle .cy2-s-eco b')||{}).textContent,ecoCol:q('#cy2-salle .cy2-s-eco b')?getComputedStyle(q('#cy2-salle .cy2-s-eco b')).color:''}});
ok(R.tot===c.fmt&&(CLAIR||R.totCol==='rgb(246, 246, 248)'),'le total du cycle en grand, en blanc (un coût) : '+R.tot);
ok(R.eur.includes(R.eurAtt)&&/· sur/.test(R.eur)&&/2 mois/.test(R.eur),'en euros au taux par défaut, la durée des abonnements à côté : '+R.eur.trim());
ok(R.mois,'la durée se règle dans la ligne des euros (− / +, « Durée des abonnements »)');
ok(R.sous.replace(/\s+/g,' ').trim()===c.comptes+' comptes chez '+c.firmes+' prop firms','« '+R.sous.trim()+' »');
ok(R.mot===c.nom&&R.lab.startsWith(c.nom),'le mot géant et l’étiquette disent le nom du cycle (« '+R.mot+' »)');
ok(R.spec===c.firmes&&R.puces.length===c.firmes&&Math.abs(R.puces.reduce((s,x)=>s+x.v,0)-c.net)<.02,'où va l’argent : un segment et une puce par firme ('+R.puces.length+'), leurs montants font le total');
ok(R.puces.every((x,i,a)=>!i||a[i-1].v>=x.v)&&R.puces.every(x=>x.logo&&/^.+ · \d+ comptes? · \$[\d,.]+ · \d+ % du cycle$/.test(String(x.tip).replace(/\u00A0/g,' '))),'les puces : de la plus chère à la moins chère, logo, le détail dans la bulle (« '+(R.puces[0]||{}).tip+' »)');
ok(/^Où va l’argent/.test(R.lg||''),'« Où va l’argent » nomme la composition');
ok(R.pills.length===3&&R.pills[0].startsWith('Cycle 1|true|')&&R.pills.every((s,i)=>s.split('|')[2]===R.pillsAtt[i]),'les cycles en pastilles, leur montant seul : '+R.pills.map(s=>s.split('|')[0]+' '+s.split('|')[2]).join(' · '));
ok(!R.eco||CLAIR||R.ecoCol==='rgb(48, 209, 88)','l’économie des codes promo en vert, sur le chiffre seul ('+R.eco+')');
// au survol d'une puce : sa bulle, et son segment s'allume
const pc=await p.$('#cy2-salle .cy2-co-c');
if(pc){await pc.hover();await p.waitForTimeout(300);
  const ho=await p.evaluate(()=>{const e=document.querySelector('#cy2-salle .cy2-co-c'), b=document.querySelector('.cpf-tip.on'), k=e.getAttribute('data-k');
    return {bulle:!!b&&b.textContent.replace(/[\s\u00A0]+/g,' ').trim()===e.getAttribute('data-tip').replace(/[\s\u00A0]+/g,' ').trim(),
      lie:[...document.querySelectorAll('#cy2-salle .cy2-spec i')].filter(i=>i.classList.contains('lie')).map(i=>i.getAttribute('data-k')).join()===k}});
  ok(ho.bulle&&ho.lie,'au survol d’une puce : sa bulle, et son segment de la barre s’allume');
  await p.mouse.move(2,2);}
// la durée des abonnements : 2 → 3 → 2
await p.evaluate(()=>document.querySelector('#cy2-salle .cy2-s-eur [data-cy="mois:p"]').click());await p.waitForTimeout(350);
const m1=await p.evaluate(()=>({m:panierCalc().P.mois,t:document.querySelector('#cy2-salle .cy2-q-mois b').textContent,f:document.activeElement&&document.activeElement.getAttribute('data-cy')}));
await p.evaluate(()=>document.querySelector('#cy2-salle .cy2-s-eur [data-cy="mois:m"]').click());await p.waitForTimeout(350);
ok(m1.m===3&&m1.t==='3 mois'&&(await C()).mois===2,'abonnements − / + à côté des euros : 2 → 3 → 2 mois');

// 5. Qui le paie : le cycle face à la cagnotte
const QP=await p.evaluate(()=>{const D=cy2Donnees(), X=rvCalc(D), cv=document.querySelector('#cy2-salle .rv-couv'), sw=document.querySelector('#cy2-salle [data-cy="rv:cag"]');
  const libre=Math.max(0,X.L.bal-X.T.engage), net=D.C.net, cag=!!(D.C.P.rv&&D.C.P.rv.cagnotte!==false);
  const cas=cag?'cag':libre>=net?'entier':libre>0?'part':!X.L.premier?'aucune':X.L.bal>0?'reservee':'sec';
  const t=cv?cv.textContent.replace(/[\s\u00A0]+/g,' '):'';
  return {cas,t,barre:!!(cv&&cv.querySelector('.rv-couv-b[aria-hidden="true"]')),sw:sw&&{role:sw.getAttribute('role'),ch:sw.getAttribute('aria-checked'),nom:sw.getAttribute('aria-label'),
      lab:(cv.querySelector('.rv-ca-t b')||{}).textContent},
    att:{entier:/Ta cagnotte le paie en entier/.test(t)&&/restent libres/.test(t),part:/Ta cagnotte \$/.test(t)&&/De ta poche \$/.test(t),sec:/Ta cagnotte est à sec/.test(t),
      reservee:/Ta cagnotte est déjà réservée/.test(t),aucune:/Pas encore de cagnotte/.test(t),cag:/(Réservé dans|Payé par) ta cagnotte/.test(t)}}});
ok(QP.att[QP.cas]&&(QP.cas==='cag'||QP.barre),'« Qui le paie » dit le cas des données (« '+QP.cas+' ») : '+QP.t.slice(0,110));
// l'interrupteur dit ce qu'il fait — il réserve, il ne décide pas qui paie : jamais « Payé par ta cagnotte » éteint sous « Ta cagnotte le paie en entier »
ok(QP.sw&&QP.sw.role==='switch'&&QP.sw.ch==='false'&&QP.sw.nom==='Réserver dans ta cagnotte'&&QP.sw.lab===QP.sw.nom,'l’interrupteur « Réserver dans ta cagnotte » est dans le pupitre (role=switch, éteint, son nom = son libellé)');

// 6. L'addition : repliée, ouverte au clic et à Entrée, un ticket qui tombe juste
const A0=await p.evaluate(()=>{const b=document.querySelector('#cy2-salle [data-cy="dis:add"]');return b&&{exp:b.getAttribute('aria-expanded'),ctrl:b.getAttribute('aria-controls'),h:document.getElementById('cy2-add').hidden,em:b.querySelector('em').textContent}});
ok(A0&&A0.exp==='false'&&A0.ctrl==='cy2-add'&&A0.h,'« L’addition » repliée sous le pupitre (« '+(A0&&A0.em)+' »)');
await p.click('#cy2-salle [data-cy="dis:add"]');await p.waitForTimeout(450);
const A1=await p.evaluate(()=>({exp:document.querySelector('[data-cy="dis:add"]').getAttribute('aria-expanded'),h:document.getElementById('cy2-add').hidden,
  ls:JSON.parse(localStorage.getItem('jd-cy2')||'{}').add,f:document.activeElement&&document.activeElement.getAttribute('data-cy')}));
ok(A1.exp==='true'&&!A1.h&&A1.ls===true&&A1.f==='dis:add','un clic l’ouvre (aria-expanded, gardée sur l’appareil, le focus reste sur la ligne)');
await p.keyboard.press('Enter');await p.waitForTimeout(400);
const A2=await p.evaluate(()=>({exp:document.querySelector('[data-cy="dis:add"]').getAttribute('aria-expanded'),ls:JSON.parse(localStorage.getItem('jd-cy2')||'{}').add}));
await p.keyboard.press('Enter');await p.waitForTimeout(400);
ok(A2.exp==='false'&&A2.ls===false&&await p.evaluate(()=>document.querySelector('[data-cy="dis:add"]').getAttribute('aria-expanded'))==='true','au clavier : Entrée la replie, Entrée la rouvre');
const AD=await p.evaluate(()=>{const D=cy2Donnees(), K=D.C, rows=[...document.querySelectorAll('#cy2-add .cy2-add-r')];
  const num=s=>parseFloat(String(s).replace(/[^\d.]/g,''));
  const r0=rows[0], sous=r0?r0.querySelector('.cy2-add-s'):null, st=sous?sous.textContent:'';
  const pub=/au prix public (\$[\d,.]+)/.exec(st), eco=/codes promo −(\$[\d,.]+)/.exec(st);
  const act=rows.find(r=>/^Activations/.test(r.querySelector('dt').textContent));
  const ecoEl=document.querySelector('#cy2-add .cy2-add-eco');
  return {dl:!!document.querySelector('#cy2-add dl.cy2-add-l dt'),c0:r0&&r0.querySelector('dt').firstChild.textContent,d0:r0&&r0.querySelector('dd').textContent,brut:simFmt(K.brut),comptes:K.comptes,
    pub:pub&&num(pub[1]),eco:eco&&num(eco[1]),brutN:K.brut,ecoCol:ecoEl?getComputedStyle(ecoEl).color:'',
    act:act&&act.querySelector('dt').firstChild.textContent,actAtt:'Activations · '+D.nAct+' sur '+D.nActivables,
    tot:(document.querySelector('#cy2-add .cy2-add-r.t dd')||{}).textContent,net:simFmt(K.net),
    somme:rows.filter(r=>!r.classList.contains('ht')&&!r.classList.contains('t')).reduce((s,r)=>s+parseFloat(r.querySelector('dd').getAttribute('data-v')),0),netN:K.net,
    zero:(document.querySelector('#cy2-add .cy2-add-n')||{}).textContent||''}});
ok(AD.dl&&AD.c0===AD.comptes+' comptes'&&AD.d0===AD.brut,'le ticket (dl) : '+AD.c0+' = '+AD.d0);
ok(AD.pub!=null&&AD.eco!=null&&Math.abs(AD.pub-AD.eco-AD.brutN)<.02&&(CLAIR||AD.ecoCol==='rgb(48, 209, 88)'),'prix public − codes promo = les comptes ('+AD.pub+' − '+AD.eco+' = '+AD.brutN+'), l’économie en vert');
ok(AD.act===AD.actAtt,'« '+AD.act+' »');
ok(AD.tot===AD.net&&Math.abs(AD.somme-AD.netN)<.02,'le total tombe juste : '+AD.tot+' (la somme des lignes)');
ok(/^[A-ZÀ-Ý]/.test(AD.zero)&&/reset/.test(AD.zero),'ce qui vaut zéro tient en une ligne grise : « '+AD.zero+' »');
await p.evaluate(()=>document.getElementById('cy2-salle').scrollIntoView({block:'start'}));await p.waitForTimeout(300);
const sal=await p.$('#cy2-salle');if(sal)await sal.screenshot({path:S+'shots/cy2_salle_'+W+(CLAIR?'_clair':'')+'.png'});

// 7. Les prop firms : tes firmes d'abord, les autres repliées, une recherche
const PF=await p.evaluate(()=>{const D=cy2Donnees(), X=rvCalc(D), PARC=simParc();
  const G=simGroupes(D.C.cat).map(g=>{const Gm=g.gammes.filter(x=>cyGammeDuMode(x.f));return Gm.length===g.gammes.length?g:Gm.length?{nom:g.nom,gammes:Gm}:null}).filter(Boolean);
  const att=G.filter(g=>{const ks=g.gammes.map(x=>x.k), pc=PARC.de(g.nom);
    return D.C.lignes.some(x=>ks.includes(x.l.firm))||(pc&&pc.total>0)||(X.P.tranches.length>0&&X.P.choix.some(c=>ks.includes(c.x.k)))}).map(g=>g.nom);
  const b=document.querySelector('[data-cy="pf:autres"]'), ordre=G.map(g=>g.nom);
  const tes=[...document.querySelectorAll('#cy2-pf-tes .cy2-f')].map(c=>c.dataset.cyF), autres=[...document.querySelectorAll('#cy2-pf-autres .cy2-f')].map(c=>c.dataset.cyF);
  const rang=L=>L.every((n,i)=>!i||ordre.indexOf(L[i-1])<ordre.indexOf(n));
  return {att,tes,autres:autres.length,nG:G.length,toutes:document.querySelectorAll('#sim-cartes .cy2-f').length,rang:rang(tes)&&rang(autres),
    titre:(document.querySelector('#cy2-pf-gt b')||{}).textContent,h:document.getElementById('cy2-pf-autres').hidden,
    b:b&&{exp:b.getAttribute('aria-expanded'),ctrl:b.getAttribute('aria-controls'),t:b.querySelector('b').textContent,em:b.querySelector('em').textContent,logos:b.querySelectorAll('.cy2-pf-alo').length}}});
ok(PF.titre==='Tes prop firms'&&PF.tes.join('|')===PF.att.join('|'),'« Tes prop firms » : celles du cycle, des comptes et du plan ('+PF.tes.join(', ')+')');
ok(PF.toutes===PF.nG&&PF.tes.length+PF.autres===PF.nG&&PF.rang,'toutes les cartes restent dans la page ('+PF.toutes+'), chaque groupe dans l’ordre du catalogue');
ok(PF.h&&PF.b&&PF.b.exp==='false'&&PF.b.ctrl==='cy2-pf-autres'&&PF.b.t==='Les autres prop firms'&&PF.b.em===PF.autres+' firmes'&&PF.b.logos>0,'« Les autres prop firms » repliées derrière une bande ('+(PF.b&&PF.b.em)+', '+(PF.b&&PF.b.logos)+' logos)');
// la recherche
await p.evaluate(()=>document.getElementById('cy2-pf-h').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
await p.click('#cy2-pf-h [data-cy="pf:q"]');await p.keyboard.type('luc');await p.waitForTimeout(700);
await attendre(()=>document.getElementById('cy2-pf-n').textContent==='1 prop firm',null,5000);
const vues=()=>p.evaluate(()=>[...document.querySelectorAll('#sim-cartes .cy2-f')].filter(c=>c.offsetParent&&!c.hidden).map(c=>c.dataset.cyF));
const Q1=await p.evaluate(()=>({n:document.getElementById('cy2-pf-n').textContent,tg:document.querySelector('[data-cy="pf:autres"]').hidden,x:!document.querySelector('[data-cy="pf:qx"]').hidden,
  f:document.activeElement&&document.activeElement.getAttribute('data-cy'),role:document.querySelector('[data-cy="pf:q"]').getAttribute('role'),gt:document.querySelector('#cy2-pf-gt em').textContent}));
const V1=await vues();
// (la firme sous son nom officiel au comparateur : « Lucid » se lit « Lucid Trading », firmes.mjs)
ok(V1.join()==='Lucid Trading'&&Q1.n==='1 prop firm'&&Q1.tg&&Q1.x&&Q1.f==='pf:q'&&Q1.role==='searchbox'&&Q1.gt==='1 trouvée','rechercher « luc » : Lucid seule (« '+Q1.gt+' »), « 1 prop firm » annoncé, la bande cachée, × pour effacer, le focus reste au champ');
await shot('recherche',false);
await p.keyboard.press('Escape');await p.waitForTimeout(350);
const V2=await vues(), Q2=await p.evaluate(()=>({v:document.querySelector('[data-cy="pf:q"]').value,f:document.activeElement&&document.activeElement.getAttribute('data-cy'),tg:document.querySelector('[data-cy="pf:autres"]').hidden,
  gt:document.querySelector('#cy2-pf-gt em').textContent}));
ok(Q2.v===''&&Q2.f==='pf:q'&&!Q2.tg&&V2.length===PF.tes.length&&Q2.gt===PF.tes.length+' firmes','Échap efface : tout revient ('+V2.length+' cartes, la bande des autres)');
await p.keyboard.type('zzz');await p.waitForTimeout(700);
await attendre(()=>document.getElementById('cy2-pf-n').textContent==='Aucune prop firm',null,5000);
const Q3=await p.evaluate(()=>{const r=document.querySelector('#sim-cartes .cy2-pf-rien');return {rien:!!r&&!r.hidden&&!!r.offsetParent,t:r?r.textContent.replace(/\s+/g,' '):'',n:document.getElementById('cy2-pf-n').textContent,cpf:!!(r&&r.querySelector('[data-cy="pf:cpf"]'))}});
ok(Q3.rien&&/Aucune prop firm ne s’appelle « zzz »/.test(Q3.t)&&Q3.n==='Aucune prop firm'&&Q3.cpf&&!(await vues()).length,'« zzz » : « Aucune prop firm ne s’appelle « zzz » », le comparateur proposé');
await p.click('[data-cy="pf:qx"]');await p.waitForTimeout(350);
ok((await vues()).length===PF.tes.length&&await p.evaluate(()=>document.querySelector('[data-cy="pf:q"]').value===''&&document.querySelector('#sim-cartes .cy2-pf-rien').hidden),'× efface la recherche');
// ouvrir les autres : gardé sur l'appareil
await p.click('[data-cy="pf:autres"]');await p.waitForTimeout(500);
const O1=await p.evaluate(()=>({exp:document.querySelector('[data-cy="pf:autres"]').getAttribute('aria-expanded'),h:document.getElementById('cy2-pf-autres').hidden,
  ls:JSON.parse(localStorage.getItem('jd-cy2')||'{}').autres,f:document.activeElement&&document.activeElement.getAttribute('data-cy')}));
ok(O1.exp==='true'&&!O1.h&&O1.ls===true&&O1.f==='pf:autres','la bande ouvre « Les autres prop firms » (aria-expanded, gardé, le focus reste)');
ok((await vues()).length===PF.nG,'toutes les cartes se voient');
// un + sur une firme des autres : elle reste dans son groupe après le redessin
const au=await p.evaluate(()=>{const c=[...document.querySelectorAll('#cy2-pf-autres .cy2-f')].find(x=>x.querySelector('.cy2-q.grand button.p:not([disabled])'));return c&&c.getAttribute('data-cy-f')});
const n0=(await C()).lignes;
if(au){
  await p.evaluate(nom=>document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"] .cy2-q.grand button.p').scrollIntoView({block:'center'}),au);await p.waitForTimeout(300);
  await p.click('#sim-cartes .cy2-f[data-cy-f="'+au+'"] .cy2-q.grand button.p');await p.waitForTimeout(700);
  const r1=await p.evaluate(nom=>{const c=document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"]');return {grp:c.parentElement.id,on:c.classList.contains('on'),n:panierCalc().lignes.length}},au);
  ok(r1.grp==='cy2-pf-autres'&&r1.on&&r1.n===n0+1,'+ chez '+au+' (des autres) : la taille entre au panier, la carte reste dans son groupe');
  await p.click('#sim-cartes .cy2-f[data-cy-f="'+au+'"] .cy2-q.grand button.m');await p.waitForTimeout(600);
  ok((await C()).lignes===n0,'− : la ligne repart');
}else ok(false,'une carte des autres avec un +');
// les cartes : neutres, au prix du comparateur
const F=await p.evaluate(()=>{const qa=s=>[...document.querySelectorAll(s)];
  const cartes=qa('#sim-cartes .cy2-f'), tl=document.querySelector('#sim-cartes .cy2-tl:not(.on) .px'), tlOn=document.querySelector('#sim-cartes .cy2-tl.on .px'), code=document.querySelector('#sim-cartes .cpf-code');
  const cs=code&&getComputedStyle(code);
  return {n:cartes.length,rang:cartes.filter(x=>x.querySelector('.cy2-f-dec,.rg')).length,fc:cartes.every(x=>/^#|rgb/.test(x.style.getPropertyValue('--fc'))),
    bords:[...new Set(cartes.map(x=>getComputedStyle(x).borderTopColor))],
    logos:cartes.filter(x=>x.querySelector('.cy2-f-lg.img img')).length,prix:tl&&getComputedStyle(tl).color,prixOn:tlOn&&getComputedStyle(tlOn).color,
    code:cs&&{col:cs.color,bg:cs.backgroundImage.slice(0,60)},
    listes:qa('#sim-cartes .cy2-f-gam.liste select').length,listesMaison:qa('#sim-cartes .cy2-f-gam.liste select.jd-sel').length,rails:qa('#sim-cartes .cy2-f-gam:not(.liste)').length,
    liste1:(()=>{const s=document.querySelector('#sim-cartes .cy2-f-gam.liste');return s?s.closest('.cy2-pf-g').id:''})()}});
ok(F.rang===0&&F.fc&&F.bords.length<=2&&(CLAIR||F.bords.every(b=>/^rgba\(255, 255, 255, 0?\.\d+\)$/.test(b))),'cartes neutres : ni rang en filigrane, ni bordure à la couleur de la firme '+JSON.stringify(F.bords));
ok(F.logos>=F.n-1,'les logos du comparateur ('+F.logos+' / '+F.n+')');
if(!CLAIR){
  ok(F.prix==='rgb(48, 209, 88)','le prix des tailles en vert (le vert d’Apple), comme dans le comparateur');
  ok(F.prixOn==='rgb(242, 242, 244)','la taille choisie : son prix passe en blanc (pas de vert sur le vert)');
  ok(F.code&&F.code.col==='rgb(241, 219, 148)'&&/gradient/.test(F.code.bg),'le code promo en verre doré (texte or pâle, pas d’or plein)');
}
ok(F.listes>0&&F.listes===F.listesMaison&&F.rails>0&&F.liste1==='cy2-pf-tes','formules : rail jusqu’à trois, liste maison au-delà ('+F.rails+' rails, '+F.listes+' listes ; la première dans « Tes prop firms »)');
const li=await p.evaluate(()=>{const s=[...document.querySelectorAll('#sim-cartes .cy2-f-gam.liste select')].find(x=>x.options.length>=4);const c=s.closest('.cy2-f');const nom=c.getAttribute('data-cy-f');
  s.value=s.options[3].value;s.dispatchEvent(new Event('change',{bubbles:true}));return {nom,v:s.options[3].text}});
await p.waitForTimeout(350);
const li2=await p.evaluate(nom=>{const c=document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"]');const s=c.querySelector('.cy2-f-gam.liste select');return {v:s.options[s.selectedIndex].text,note:c.querySelector('.cy2-f-note').textContent}},li.nom);
ok(li2.v===li.v&&li2.note.includes(li.v),'choisir une formule dans la liste : '+li2.v+' — '+li2.note);
if(W>=860){
  const bb=await (await p.$('#cy2-pf-tes .cy2-f')).boundingBox();
  await p.mouse.move(bb.x+bb.width*.8,bb.y+bb.height*.2);await p.mouse.move(bb.x+bb.width*.85,bb.y+bb.height*.25);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>{const c=document.querySelector('#cy2-pf-tes .cy2-f');return !c.style.getPropertyValue('--rx')&&getComputedStyle(c).transform==='none'}),'la carte ne s’incline pas vers la souris (le style d’Apple)');
  await p.mouse.move(5,5);
}

// 8. La barre au fond des cartes ; un + dans une carte : la barre suit, un lecteur d'écran l'entend, la page ne saute pas
await p.evaluate(()=>{const g=document.getElementById('cy2-pf-tes'), r=g.getBoundingClientRect();scrollTo(0,r.bottom+scrollY-innerHeight+30)});
await p.waitForTimeout(700);await posee();
const B=await p.evaluate(()=>{const d=document.getElementById('cy2-dock'), cs=getComputedStyle(d);
  return {top:d.getBoundingClientRect().top,att:parseFloat(cs.top),colle:d.classList.contains('cy2-colle'),vis:getComputedStyle(d.querySelector('.cy2-dock-tot')).visibility,
    v:d.querySelector('.cy2-dock-v').textContent,vAtt:simFmt(panierCalc().net),cur:(d.querySelector('[aria-current="true"]')||{}).getAttribute?.('data-nav')}});
ok(Math.abs(B.top-B.att)<=2&&B.colle,'au fond des cartes, la barre reste collée sous la barre du haut ('+Math.round(B.top)+' px pour '+B.att+')');
ok(B.vis==='visible'&&B.v===B.vAtt,'le total du cycle y est en vue : '+B.v);
ok(B.cur==='firmes','le sommaire est sur « Prop firms »');
await shot('colle',false);
const ch=await p.evaluate(()=>{const c=[...document.querySelectorAll('#cy2-pf-tes .cy2-f:not(.on)')].find(x=>x.querySelectorAll('.cy2-tl').length>=3);
  const nom=c.getAttribute('data-cy-f');c.querySelectorAll('.cy2-tl')[2].click();return nom});
await p.waitForTimeout(350);
const ch1=await p.evaluate(nom=>{const c=document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"]');const t=c.querySelectorAll('.cy2-tl')[2];
  return {on:t.getAttribute('aria-pressed'),pu:c.querySelector('.cy2-f-pu b').textContent,px:t.querySelector('.px').textContent}},ch);
ok(ch1.on==='true'&&ch1.px.startsWith(ch1.pu),'choisir une taille : elle s’allume, son prix passe en grand ('+ch1.pu+')');
await p.evaluate(nom=>{document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"] .cy2-q.grand button.p').scrollIntoView({block:'center'})},ch);
await p.waitForTimeout(250);
await p.hover('#sim-cartes .cy2-f[data-cy-f="'+ch+'"] .cy2-q.grand button.p');await p.waitForTimeout(600);await posee();   // la carte survolée se soulève : on mesure après
const avant=await p.evaluate(nom=>document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"] .cy2-q.grand button.p').getBoundingClientRect().top,ch);
const c8=await C();
await p.click('#sim-cartes .cy2-f[data-cy-f="'+ch+'"] .cy2-q.grand button.p');await p.waitForTimeout(1000);await posee();
const ap=await p.evaluate(nom=>{const c=document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"]');const b=c.querySelector('.cy2-q.grand button.p');const K=panierCalc();
  return {top:b.getBoundingClientRect().top,on:c.classList.contains('on'),grp:c.parentElement.id,badge:(c.querySelectorAll('.cy2-tl')[2].querySelector('.cy2-tl-n')||{}).textContent,
    lignes:K.lignes.length,pan:document.querySelectorAll('#cy2-pan .cy2-li').length,dv:document.querySelector('#cy2-dock .cy2-dock-v').textContent,net:simFmt(K.net),
    dit:document.getElementById('cy2-annonce').textContent,ditAtt:K.P.nom+' : '+K.comptes+' comptes, '+simFmt(K.net),f:document.activeElement&&document.activeElement.getAttribute('data-cy')}},ch);
ok(ap.on&&ap.badge==='1'&&ap.lignes===ap.pan&&ap.lignes===c8.lignes+1&&ap.grp==='cy2-pf-tes','+ dans une carte : la taille entre au panier (pastille 1, une ligne de plus, la carte s’allume, elle reste à sa place)');
ok(ap.dv===ap.net&&ap.net!==c8.fmt,'la barre suit : '+c8.fmt+' → '+ap.dv);
ok(ap.dit===ap.ditAtt,'un lecteur d’écran l’entend : « '+ap.dit+' »');
ok(Math.abs(ap.top-avant)<2&&/^q:/.test(ap.f||''),'la page ne saute pas quand le panier, au-dessus, gagne une ligne ('+Math.round(avant)+' → '+Math.round(ap.top)+'), le focus reste sur le +');
await p.click('#sim-cartes .cy2-f[data-cy-f="'+ch+'"] .cy2-q.grand button.m');await p.waitForTimeout(700);
ok((await C()).lignes===c8.lignes,'− : la ligne repart');

// 9. Le sommaire : « Ta cagnotte » y mène, le pouce suit ; en haut, « Ton cycle »
await p.click('#cy2-dock [data-nav="cagnotte"]');await p.waitForTimeout(1500);await arrivee('rv');await posee();
const N1=await p.evaluate(()=>({rv:document.getElementById('rv').getBoundingClientRect().top,bas:cy2DockBas()}));
ok(Math.abs(N1.rv-N1.bas)<=30,'« Ta cagnotte » amène la cagnotte sous la barre ('+Math.round(N1.rv)+' px, la barre finit à '+Math.round(N1.bas)+')');
ok(await cur()==='cagnotte','le pouce passe sur « Ta cagnotte » (aria-current)');
await p.click('#cy2-dock [data-nav="tous"]');await p.waitForTimeout(1500);await attendre(()=>document.getElementById('cy2-plan').getBoundingClientRect().top<innerHeight,null,10000);await posee();
ok(await cur()==='tous'&&await p.evaluate(()=>document.getElementById('cy2-plan').getBoundingClientRect().top<innerHeight),'« Tous tes cycles » y mène');
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(700);await posee();
ok(await cur()==='cycle','revenu en haut, le sommaire repasse sur « Ton cycle »');
await p.click('#cy2-dock [data-nav="firmes"]');await p.waitForTimeout(1500);await arrivee('cy2-pf-h');await posee();
const N2=await p.evaluate(()=>({t:document.getElementById('cy2-pf-h').getBoundingClientRect().top,bas:cy2DockBas()}));
ok(Math.abs(N2.t-N2.bas)<=30&&await cur()==='firmes','« Prop firms » amène le titre des prop firms sous la barre');
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(600);await posee();

// 10. Le panier : −, +, × (le focus reste sur le geste)
c=await C();
const pan=await p.evaluate(()=>[...document.querySelectorAll('#cy2-pan .cy2-li')].map(l=>l.getAttribute('data-cy-l')));
ok(pan.length===c.lignes,'une bande par ligne du panier ('+pan.length+')');
await p.evaluate(()=>{const b=document.querySelector('#cy2-pan .cy2-li .cy2-q button.p');b.focus();b.click()});await p.waitForTimeout(350);
const f1=await p.evaluate(()=>({f:document.activeElement&&document.activeElement.getAttribute('data-cy'),n:document.querySelector('#cy2-pan .cy2-li .cy2-q b').textContent}));
ok(f1.n==='4'&&/^li:.+:p$/.test(f1.f||''),'+ : 3 → 4 comptes, le focus reste sur le + ('+f1.f+')');
await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelector('#cy2-pan .cy2-li .cy2-q b').textContent)==='5','Entrée sur le + : 5 comptes');
await p.evaluate(()=>{document.querySelector('#cy2-pan .cy2-li .cy2-q button.m').click()});await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelector('#cy2-pan .cy2-li .cy2-q button.m').click()});await p.waitForTimeout(300);
ok((await C()).comptes===c.comptes,'− − : retour à '+c.comptes+' comptes');

// 11. « Scinder ou fusionner » : replié sous le panier, ouvert sans puce coupée
const T0=await p.evaluate(()=>{const b=document.querySelector('#rv-tr [data-cy="rv:outils"]'), pan=document.getElementById('cy2-pan');
  return b&&{exp:b.getAttribute('aria-expanded'),h:document.getElementById('rv-tr-c').hidden,em:b.querySelector('em').textContent,sous:!!pan&&!!(pan.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)}});
ok(T0&&T0.exp==='false'&&T0.h&&T0.sous,'« Scinder ou fusionner » replié sous le panier (« '+(T0&&T0.em)+' »)');
await p.evaluate(()=>document.querySelector('#rv-tr [data-cy="rv:outils"]').scrollIntoView({block:'center'}));await p.waitForTimeout(250);
await p.click('#rv-tr [data-cy="rv:outils"]');await p.waitForTimeout(600);
const T1=await p.evaluate(()=>({exp:document.querySelector('#rv-tr [data-cy="rv:outils"]').getAttribute('aria-expanded'),h:document.getElementById('rv-tr-c').hidden,
  n:document.querySelectorAll('#rv-tr .rv-sc-g').length,fu:document.querySelectorAll('#rv-tr .rv-fu-l button').length,ls:JSON.parse(localStorage.getItem('jd-rv')||'{}').outils,
  coupees:[...document.querySelectorAll('#rv-tr .rv-sc-gl i')].filter(i=>{const g=i.closest('.rv-sc-g').getBoundingClientRect(), r=i.getBoundingClientRect();return i.scrollWidth>i.clientWidth+1||r.right>g.right+1}).map(i=>i.textContent)}));
ok(T1.exp==='true'&&!T1.h&&T1.ls===true&&T1.n===3&&T1.fu===3,'ouvert (gardé sur l’appareil) : 3 aperçus de la scission, 3 cycles à fusionner');
ok(!T1.coupees.length,'aucune puce de la scission coupée '+(T1.coupees.length?JSON.stringify(T1.coupees):''));

// 12. Tous tes cycles : une ligne par cycle, le pied fait la somme ; l'état d'une tranche et son pupitre
const PL=await p.evaluate(()=>{const s=document.getElementById('cy2-plan');s.scrollIntoView({block:'center'});
  return {lignes:s.querySelectorAll('.cy2-pl-r').length,tot:s.querySelector('.cy2-pl-t b').textContent,pistes:s.querySelectorAll('.cy2-pl-r .ap-pg').length,tr:s.querySelectorAll('.cy2-pl-tr').length,
    att:simFmt(getUserData().cycles.liste.reduce((t,x)=>t+panierCalc(x).net,0)),on:[...s.querySelectorAll('.cy2-pl-go')].map(b=>b.getAttribute('aria-pressed')).join()}});
await p.waitForTimeout(700);
ok(PL.lignes===3&&PL.tot===PL.att&&PL.pistes===3&&!PL.tr&&PL.on==='true,false,false','tous tes cycles : 3 lignes, une piste pleine chacune, le pied fait la somme ('+PL.tot+'), aucune tranche');
await p.evaluate(()=>simPersist(d=>{d.cycles.liste[1].rv={grp:'g',t:1,quand:todayISO(),cree:todayISO(),cagnotte:true}}));
await attendre(()=>!!document.querySelector('#cy2-plan .cy2-pl-tr'));await p.waitForTimeout(300);
const TR=await p.evaluate(()=>{const s=document.getElementById('cy2-plan'), r=s.querySelectorAll('.cy2-pl-r')[1], l=r&&r.querySelector('.cy2-pl-tr');
  return {l:!!l,st:l?l.querySelector('.rv-st').textContent:'',t:l?l.querySelector('.rv-fn-t').textContent:'',date:!!(l&&l.querySelector('.ap-date')),
    fa:!!s.querySelector('[data-cy="rv:fa:c2"]'),fc:!!s.querySelector('[data-cy="rv:fc:c2"]'),cv:document.querySelectorAll('#cy2-plan [data-cy^="cv:"]').length}});
ok(TR.l&&TR.st==='À lancer'&&TR.date&&TR.fa&&TR.fc&&!TR.cv,'une tranche : sous la ligne de son cycle, sa date, « À lancer », « C’est acheté » et « Clore » ('+TR.t+')');
await p.evaluate(()=>document.getElementById('cy2-plan').scrollIntoView({block:'center'}));await p.waitForTimeout(400);
await shot('plan',false);
await p.click('#cy2-plan [data-cy="pl:c2"]');await p.waitForTimeout(1800);
// le défilement doux remonte de 9 000 px : sous une forte charge il peut durer, on attend qu'il arrive (8 s au plus) avant de mesurer
await attendre(()=>{const s=document.getElementById('cy2-salle');return !!s&&Math.abs(s.getBoundingClientRect().top-cy2DockBas())<=34},null,8000);await posee();
const CV=await p.evaluate(()=>{const s=document.getElementById('cy2-salle'), cv=s.querySelector('.rv-couv.cag'), D=cy2Donnees(), X=rvCalc(D), o=X.T.liste.find(z=>z.c.id==='c2');
  const sw=s.querySelector('[data-cy="rv:cag"]');
  return {nom:panierCalc().P.nom,cag:!!cv,b:cv?cv.querySelector('.rv-couv-ht b').textContent:'',em:cv?cv.querySelector('.rv-couv-ht em').textContent:'',st:cv?(cv.querySelector('.rv-st')||{}).textContent:'',
    fa:!!s.querySelector('[data-cy="cv:fa:c2"]'),fc:!!s.querySelector('[data-cy="cv:fc:c2"]'),eng:o?o.engage:0,sw:sw?sw.getAttribute('aria-checked'):'',
    haut:s.getBoundingClientRect().top,bas:cy2DockBas()}});
ok(CV.nom==='Cycle 2'&&CV.cag&&CV.b===(CV.eng>0?'Réservé dans ta cagnotte':'Payé par ta cagnotte')&&/^Tranche 1 · maintenant · \d+ sur \d+ achetés?$/.test(CV.em)&&CV.st==='À lancer','« Ouvrir » : le pupitre de la tranche dit « '+CV.b+' » (« '+CV.em+' », '+CV.st+')');
ok(CV.fa&&CV.fc&&CV.sw==='true','ses gestes dans le pupitre (cv:fa, cv:fc), l’interrupteur allumé');
ok(Math.abs(CV.haut-CV.bas)<=34,'la page remonte au pupitre, sous la barre ('+Math.round(CV.haut)+' px)');
// Une tranche que la cagnotte ne couvre pas, ou en partie : « Réservé » ne vaut que pour ce qu'elle couvre, le reste sort de ta
// poche (en orange, comme pour un cycle simple) — dans le pupitre et sous sa ligne de « Tous tes cycles »
const B0=await p.evaluate(()=>JSON.stringify({e:getUserData().accounting.expenses,p:getUserData().accounting.payouts}));
const TITRES={part:'Réservé dans ta cagnotte',sec:'Ta cagnotte est à sec',aucune:'Pas encore de cagnotte',retour:'Réservé dans ta cagnotte'};
const couvTr=async cas=>{
  await p.evaluate(([cas,B0])=>simPersist(d=>{const B=JSON.parse(B0);d.accounting.expenses=B.e;d.accounting.payouts=B.p;
    const X=rvCalc({data:d}), bal=X.L.bal, e=X.T.liste.find(o=>o.c.id==='c2').engage;
    // une grosse dépense chez une autre firme vide la cagnotte, en partie (il en reste la moitié de la tranche) ou en entier
    const v=cas==='part'?bal-e/2:cas==='sec'?bal+50000:0;
    if(v>0)d.accounting.expenses.push({id:'t-gros',date:todayISO(),propfirm:'Autre firme',account:'',price:Math.round(v*100)/100,validated:false,paidOut:false,comment:'Achat'});
    if(cas==='aucune')d.accounting.payouts=[];}),[cas,B0]);
  // le titre attendu, et la part « De ta poche » présente (à moitié, à sec, sans payout) ou absente (la cagnotte rendue)
  await attendre(([t,po])=>{const cv=document.querySelector('#cy2-salle .rv-couv.cag'), b=cv&&cv.querySelector('.rv-couv-ht b');
    return !!b&&b.textContent===t&&!!cv.querySelector('.rv-couv-k.poche')===po},[TITRES[cas],cas!=='retour'],10000);
  return p.evaluate(()=>{const cv=document.querySelector('#cy2-salle .rv-couv.cag'), o=rvCalc(cy2Donnees()).T.liste.find(z=>z.c.id==='c2');
    const num=x=>parseFloat(String(x).replace(/[^\d.]/g,'')), k=c=>{const e=cv&&cv.querySelector('.rv-couv-k.'+c+' b');return e?num(e.textContent):null};
    return {b:cv?cv.querySelector('.rv-couv-ht b').textContent:'',s:cv?(cv.querySelector('.rv-couv-s')||{}).textContent||'':'',cag:k('cag'),poche:k('poche'),eng:o.engage,
      barre:!!(cv&&cv.querySelector('.rv-couv-b[aria-hidden="true"] i.poche')),ligne:(document.querySelector('#cy2-plan .cy2-pl-r.tr .rv-fn-t')||{}).textContent||''}});
};
const pres=(a,b)=>a!=null&&b!=null&&Math.abs(a-b)<=.02;
let TC=await couvTr('part');
ok(TC.b==='Réservé dans ta cagnotte'&&pres(TC.cag,TC.eng/2)&&pres(TC.cag+TC.poche,TC.eng)&&TC.barre&&!TC.s&&/ · \$[\d,.]+ réservés dans ta cagnotte · \$[\d,.]+ de ta poche$/.test(TC.ligne),
  'une tranche que la cagnotte couvre à moitié : « Ta cagnotte » '+TC.cag+' $ et « De ta poche » '+TC.poche+' $ (« '+TC.ligne+' »)');
TC=await couvTr('sec');
ok(TC.b==='Ta cagnotte est à sec'&&TC.cag===null&&pres(TC.poche,TC.eng)&&TC.barre&&!/réservés/.test(TC.s)&&/ · ta cagnotte est à sec · \$[\d,.]+ de ta poche$/.test(TC.ligne),
  'une tranche et une cagnotte à sec : « Ta cagnotte est à sec », « De ta poche » '+TC.poche+' $, plus de « réservés » (« '+TC.ligne+' »)');
TC=await couvTr('aucune');
ok(TC.b==='Pas encore de cagnotte'&&pres(TC.poche,TC.eng)&&TC.barre&&!/réservés/.test(TC.s)&&/ · pas encore de cagnotte · \$[\d,.]+ de ta poche$/.test(TC.ligne),
  'une tranche sans aucun payout : « Pas encore de cagnotte », « De ta poche » '+TC.poche+' $');
TC=await couvTr('retour');
ok(TC.b==='Réservé dans ta cagnotte'&&/^\$[\d,.]+ réservés$/.test(TC.s.trim())&&TC.poche===null&&!TC.barre,'la cagnotte rendue : « Réservé dans ta cagnotte », « '+TC.s.trim()+' »');
await p.evaluate(()=>simPersist(d=>{delete d.cycles.liste[1].rv}));await p.waitForTimeout(500);
await p.evaluate(()=>simCycleAller(getUserData().cycles.liste[0].id));await p.waitForTimeout(800);
ok((await C()).nom==='Cycle 1'&&await p.evaluate(()=>!document.querySelector('#cy2-plan .cy2-pl-tr')),'la tranche retirée, retour au cycle 1');

// 13. Les plaques paraissent au défilement ; la page entière
await p.evaluate(()=>{[...document.querySelectorAll('#sim-cartes .cy2-f')].pop().scrollIntoView({block:'center'})});await p.waitForTimeout(800);
ok(await p.evaluate(()=>[...document.querySelectorAll('#sim-cartes .cy2-f')].pop().classList.contains('vu')),'la dernière plaque paraît quand on la voit');
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)});
await p.waitForTimeout(1500);
await p.evaluate(()=>{document.querySelectorAll('#view-sim .cpx-rv').forEach(e=>e.classList.add('vu','fini'))});await p.waitForTimeout(400);
await shot('page');

// 14. Rien ne déborde, règles de la maison (tout ouvert : l'addition, les autres prop firms, Scinder ou fusionner)
let d=await deborde();ok(!d.length,W+'×'+H+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
let rm=await reglesMaison();ok(!rm.title&&!rm.natif,'aucune bulle title, aucune case ni liste natives');
if(W<860)ok(!rm.petits.length,'cibles d’au moins 40 px au doigt '+(rm.petits.length?JSON.stringify(rm.petits):''));
if(CLAIR){
  const cl=await p.evaluate(()=>{const lum=c=>{const m=/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)/.exec(c);return m?(+m[1]+ +m[2]+ +m[3])/3:0};
    return {barre:lum(getComputedStyle(document.querySelector('#cy2-dock .cy2-dock-b')).backgroundColor),pouce:lum(getComputedStyle(document.querySelector('#cy2-dock .cy2-somm-pil')).backgroundColor)}});
  ok(cl.barre>200&&cl.pouce>200,'en clair : la barre en plaque blanche, le pouce du sommaire blanc '+JSON.stringify(cl));
}

// 15. Renommer et supprimer un cycle : les fenêtres de la maison
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('#cy2-salle .cyc-act .cyc-ic').click());
await p.waitForSelector('.jda-ov:not(.sort) .jda-in');await p.waitForTimeout(150);
await p.fill('.jda-in','Vague d’octobre');await p.keyboard.press('Enter');
const ren=await attendre(()=>{const m=document.querySelector('#cy2-salle .cy2-s-mot'), b=document.querySelector('#cy2-dock .cy2-dock-tot b');
  return !!m&&m.textContent==='Vague d’octobre'&&getUserData().cycles.liste[0].nom==='Vague d’octobre'&&!!b&&b.textContent==='Vague d’octobre'},null,30000);   // un rendu à 1 440 a pris 12 s sous une charge de 48
ok(ren&&await p.evaluate(()=>document.querySelector('#cy2-dock .cy2-dock-tot b').textContent==='Vague d’octobre'),'renommer : fenêtre maison, le nom, le mot géant et la barre suivent');
await p.evaluate(()=>{const b=document.querySelector('#cy2-salle .cyc-tabs .cyc-t:last-child');b.click()});await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('#cy2-salle .cyc-act .cyc-ic.ko').click());
await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(150);
const dlg=await p.evaluate(()=>({t:document.querySelector('.jda-t').textContent,danger:document.activeElement.classList.contains('jda-non'),rouge:document.querySelector('.jda-ok').classList.contains('rouge')}));
await p.click('.jda-ok');
await attendre(()=>getUserData().cycles.liste.length===2);await p.waitForTimeout(300);
const nCyc=await p.evaluate(()=>({n:getUserData().cycles.liste.length,somm:[...document.querySelectorAll('#cy2-dock [data-nav]')].length,plan:document.querySelectorAll('#cy2-plan .cy2-pl-r').length}));
ok(/Supprimer « Cycle de novembre »/.test(dlg.t)&&dlg.danger&&dlg.rouge&&nCyc.n===2&&nCyc.plan===2,'supprimer : confirmation rouge (focus sur Annuler), le cycle part de partout '+JSON.stringify([dlg,nCyc]));

// 16. Vider le panier : une confirmation de la maison, puis l'état vide
await p.evaluate(()=>simCycleAller(getUserData().cycles.liste[0].id));await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('#cy2-pan .cy2-st .cy2-b2').click());await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(150);
await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));
ok((await C()).lignes>0,'vider, puis Échap : rien n’est retiré');
await p.evaluate(()=>document.querySelector('#cy2-pan .cy2-st .cy2-b2').click());await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(150);
await p.click('.jda-ok');await attendre(()=>!!document.querySelector('#cy2-salle.t-vide'));await p.waitForTimeout(300);
const vide=await p.evaluate(()=>({vide:!!document.querySelector('#cy2-salle.t-vide'),titre:(document.querySelector('#cy2-salle .cy2-s-titre')||{}).textContent,pan:!!document.getElementById('cy2-pan'),
  pas:document.querySelectorAll('#cy2-salle .cy2-pa').length,add:!!document.querySelector('[data-cy="dis:add"]'),couv:!!document.querySelector('#cy2-salle .rv-couv'),
  dv:document.querySelector('#cy2-dock .cy2-dock-v').textContent,go:(document.querySelector('#cy2-salle .cy2-b1')||{}).textContent,n:panierCalc().lignes.length}));
ok(vide.vide&&vide.titre==='Ton panier est vide'&&!vide.pan&&vide.pas===3&&vide.n===0,'panier vide : le pupitre le dit, trois gestes');
ok(!vide.add&&!vide.couv&&vide.dv==='vide','ni « L’addition » ni « Qui le paie » à zéro ; la barre dit « vide »');
await p.evaluate(()=>document.querySelector('#cy2-salle .cy2-b1').click());
await p.waitForTimeout(1500);await arrivee('cy2-pf-h');await posee();
const go=await p.evaluate(()=>({t:Math.round(document.getElementById('cy2-pf-h').getBoundingClientRect().top),bas:Math.round(cy2DockBas()),f:document.activeElement&&document.activeElement.getAttribute('data-cy')}));
ok(/Voir les prop firms/.test(vide.go)&&Math.abs(go.t-go.bas)<=34&&go.f!=='pf:q','« Voir les prop firms » mène aux cartes, sous la barre (titre à '+go.t+' px), sans ouvrir le clavier');
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);
await shot('vide',false);
d=await deborde();rm=await reglesMaison();
ok(!d.length&&!rm.title&&!rm.natif&&(W>=860||!rm.petits.length),'panier vide : rien ne déborde, ni title ni natif'+(W<860?', cibles de 40 px':'')+(d.length||rm.petits.length?' '+JSON.stringify([d,rm.petits]):''));

// 17. Mouvement réduit : rien ne bouge
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{switchView('home');switchView('sim')});await p.waitForTimeout(400);
const calme=await p.evaluate(()=>({anim:document.getElementById('view-sim').classList.contains('cy2-anim'),
  run:[...document.querySelectorAll('#view-sim *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&parseFloat(s.animationDuration)>0}).length,
  pouce:getComputedStyle(document.querySelector('#cy2-dock .cy2-somm-pil')).transitionDuration,
  vus:[...document.querySelectorAll('#sim-cartes .cy2-f')].every(e=>e.classList.contains('vu')&&getComputedStyle(e).opacity==='1')}));
ok(!calme.anim&&!calme.run&&calme.vus&&/^0s/.test(calme.pouce),'mouvement réduit : rien ne bouge, le pouce sans transition, toutes les plaques sont là '+JSON.stringify(calme));
await p.click('#cy2-dock [data-nav="cagnotte"]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>Math.abs(document.getElementById('rv').getBoundingClientRect().top-cy2DockBas())<=30),'mouvement réduit : le sommaire mène d’un coup à la cagnotte');
await p.emulateMedia({reducedMotion:'no-preference'});
await p.evaluate(()=>scrollTo(0,0));

// 18. L'ancien thème garde son rendu, le nouveau revient
await p.evaluate(()=>jdDesign(false));await p.waitForTimeout(700);
const v1=await p.evaluate(()=>({salle:!!document.getElementById('cy2-salle'),dock:!!document.getElementById('cy2-dock'),contents:getComputedStyle(document.getElementById('sim-hero')).display==='contents',
  tot:!!document.querySelector('#sim-hero .sim-tot'),on:document.getElementById('view-sim').classList.contains('cy2-on'),cartes:!!document.querySelector('#sim-cartes .pf')}));
await p.evaluate(()=>jdDesign(true));await p.waitForTimeout(700);
const v2=await p.evaluate(()=>({salle:!!document.getElementById('cy2-salle'),dock:!!document.getElementById('cy2-dock'),cartes:document.querySelectorAll('#sim-cartes .cy2-f').length}));
ok(!v1.salle&&!v1.dock&&!v1.contents&&v1.tot&&!v1.on&&v1.cartes,'ancien thème : le rendu d’origine (.sim-tot, cartes .pf), ni barre collante ni display:contents');
ok(v2.salle&&v2.dock&&v2.cartes>0,'retour au nouveau design : le pupitre, la barre et les plaques reviennent');

ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
