// Réinvestir ses payouts, dans la page Cycles (outils/cycles/reinvest.js) : la cagnotte sur des données construites à la
// main (payouts, dépenses de compte, reset, activation, une plateforme et un achat payé avec le solde hors cagnotte, des
// achats d'avant le premier payout ignorés), la part globale (choix rapides, curseur au clavier et à la souris) et payout
// par payout (la carte se retourne), le grand livre (repartir de zéro, reprendre l'historique), les conseils (la firme qui
// réussit en tête, celle qui échoue écartée, le rythme des verdicts, la réserve, les plafonds de comptes du comparateur),
// la simulation d'un payout, la création des tranches (cycles marqués `rv`), les achats lus dans la comptabilité, « C'est
// acheté », clore, scinder, fusionner, payer un cycle par la cagnotte, le plan replié ; l'historique court (base
// prudente) et le compte sans payout ; données gardées (sans champ undefined) ; rien de natif, aucun title, rien qui
// déborde, cibles de 40 px au doigt, mouvement réduit ; l'ancien thème sans la partie ; aucune erreur.
// La forme simplifiée (16 octobre 2026) : ce qui explique ou redit passe dans une bulle (data-tip) et reste lu par un
// lecteur d'écran (.cy2-sr) — la formule de la cagnotte, l'exemple de la part, le rythme réel, les consignes, les faits
// d'une firme, la fin de la phrase du plan ; « Pourquoi ce plan » se replie ; rien n'est perdu ; ligne MESURE.
//   node reinvest.mjs            (1440 × 900)
//   node reinvest.mjs 390 844    (téléphone ; aussi 360 740)
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8720+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n,full=false)=>p.screenshot({path:S+'shots/rv_'+n+'_'+W+'.png',fullPage:full});
const pause=ms=>p.waitForTimeout(ms);
const deborde=()=>p.evaluate(()=>{const Wi=innerWidth, out=[], v=document.getElementById('view-sim'), h=v.querySelector('.container').getBoundingClientRect();
  if(document.documentElement.scrollWidth>Wi+1)out.push('page '+document.documentElement.scrollWidth);
  const coupe=e=>{for(let a=e.parentElement;a&&a!==v;a=a.parentElement){const s=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(s.overflowX))return true}return false};
  v.querySelectorAll('#rv *,#rv-tr *,.rv-couv *').forEach(e=>{if(e.closest('[aria-hidden="true"],svg'))return;const r=e.getBoundingClientRect();if(!r.width||coupe(e))return;
    if(r.right>Math.min(Wi,h.right)+1||r.left<Math.max(0,h.left)-1)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)});
  return [...new Set(out)].slice(0,8)});
const reglesMaison=()=>p.evaluate(()=>{const v=document.getElementById('view-sim');
  const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'};
  const zone=[...v.querySelectorAll('#rv,#rv-tr,.rv-couv')];
  const dans=s=>zone.flatMap(z=>[...z.querySelectorAll(s)]);
  return {title:v.querySelectorAll('[title]').length,
    natif:dans('select').length+dans('input[type=checkbox],input[type=number],input[type=range]').filter(vis).length,
    petits:innerWidth<860?dans('button,a[href],[role=slider]').filter(vis).filter(b=>{const r=b.getBoundingClientRect();return r.height<39.5||r.width<39.5}).map(b=>(b.className||b.tagName)+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)).slice(0,6):[]}});
const X=()=>p.evaluate(()=>{const X=rvCalc(null);return {bal:X.L.bal,mis:X.L.mis,parC:X.L.parC,poche:X.L.poche,recu:X.L.recu,dep:X.L.dep,hors:X.L.hors,horsN:X.L.horsN,nEv:X.L.ev.length,
  pct:X.R.pct,pctChoisi:X.R.pctChoisi,par:X.R.par,depuis:X.R.depuis,engage:X.T.engage,reel:X.reel,
  P:{prudent:X.P.prudent,res:X.P.res,reserve:X.P.reserve,libre:X.P.libre,E:X.P.E,total:X.P.total,comptes:X.P.comptes,delai:X.P.delai,dispo:X.P.dispo,
    choix:X.P.choix.map(c=>({fid:c.x.fid,v:c.h.verdict,taille:c.x.taille,prix:c.x.prix,k:c.x.k})),ecartees:X.P.ecartees.map(h=>h.fid),
    tranches:X.P.tranches.map(t=>({t:t.t,quand:t.quand,total:t.total,comptes:t.comptes,firmes:t.lignes.map(l=>l.x.fid)})),raisons:X.P.raisons.map(r=>r.k+'|'+r.t+(r.o?' '+r.o:''))},
  T:X.T.liste.map(o=>({id:o.c.id,nom:o.c.nom,t:o.c.rv.t,ach:o.ach,units:o.units,statut:o.statut,engage:o.engage,cag:o.cag,net:o.K.net})),
  H:Object.fromEntries(Object.keys(X.Hs.H).map(k=>[k,{v:X.Hs.H[k].verdict,val:X.Hs.H[k].val,te:X.Hs.H[k].termines,recu:X.Hs.H[k].recu,dep:X.Hs.H[k].dep}]))}});
const proche=(a,b,e)=>Math.abs(a-b)<=(e||.011);
const confirmer=async()=>{await p.waitForSelector('.jda-ov:not(.sort) .jda-ok');await pause(150);const t=await p.evaluate(()=>document.querySelector('.jda-t').textContent);await p.click('.jda-ok');await pause(600);return t};
const dispoTexte=()=>p.evaluate(()=>{const e=document.querySelector('#rv-salle .rv-dispo');return e?e.textContent:''});
// Le texte visible d'un élément (sans ce qui n'est lu que par un lecteur d'écran, ni ce qui est caché), et les aides de la
// forme simplifiée, posées une fois dans la page.
const aides=()=>p.evaluate(()=>{
  window.__cache=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width<=1&&r.height<=1};
  window.__vis=el=>{const out=[];const marche=n=>{for(const c of n.childNodes){if(c.nodeType===3){if(c.textContent.trim())out.push(c.textContent)}else if(c.nodeType===1){
    const cs=getComputedStyle(c);if(cs.display==='none'||cs.visibility==='hidden'||c.hidden||c.classList.contains('cy2-sr'))continue;marche(c)}}};if(el)marche(el);
    return out.join('').replace(/[\s\u00A0\u202F]+/g,' ').trim()};
  window.__tip=s=>{const e=typeof s==='string'?document.querySelector(s):s;return e?(e.getAttribute('data-tip')||'').replace(/[\u00A0\u202F]/g,' '):''};
  window.__n=t=>String(t||'').replace(/[\s\u00A0\u202F]+/g,' ').trim();
});

/* ── Les données : un trader construit à la main ──
   Apex : 4 challenges validés (dont un devenu financé, en cours) et 2 cramés ; Topstep : 4 cramés (et 600 $ dépensés,
   aucun payout) ; Bulenox : 2 validés, 1 en cours. Délais des verdicts : 9, 11, 13, 15, 6, 20 / 5, 7, 9, 30 / 12, 10
   → médiane 10,5 → 11 jours. Payouts : 1 000 $ (il y a 60 jours), 800 $ (35), 900 $ (10), tous chez Apex. Après le
   premier payout : un achat de 49,80 $, un reset de 80 $, un abonnement Tradovate (99 $, hors cagnotte), un compte payé
   avec le solde d'un financé (0 $, hors cagnotte), une activation de 59 $. Avant : 6 Apex, 4 Topstep, 3 Bulenox. */
const charger=mode=>p.evaluate(mode=>{
  const J=n=>new Date(Date.parse(todayISO()+'T12:00:00Z')-n*864e5).toISOString().slice(0,10);
  const A={}, exp=[], pay=[];
  const ch=(id,firm,size,c,etat,j,extra)=>{A[id]=Object.assign({propFirm:firm,size,phase:'challenge',state:etat,createdAt:J(c),challenge:{target:3000,days:[]},funded:{target:250,days:[]}},
    etat==='passed'?{passedAt:J(c-j)}:etat==='blown'?{blownAt:J(c-j),blownReason:'test'}:{},extra||{})};
  const dep=(id,j,firm,prix,comment,extra)=>exp.push(Object.assign({id,date:J(j),propfirm:firm,account:'',price:prix,validated:false,paidOut:false,comment:comment||''},extra||{}));
  if(mode==='complet'){
    const cpf={f:'apex',p:'intraday',t:50000,type:'eval',formule:'Intraday'};
    ch('ACC-01-C','Apex',50000,160,'passed',9,{cpf});ch('ACC-02-C','Apex',50000,150,'passed',11,{cpf});ch('ACC-03-C','Apex',50000,140,'passed',13,{cpf});
    ch('ACC-04-C','Apex',50000,130,'passed',15,{cpf});ch('ACC-05-C','Apex',50000,120,'blown',6,{cpf});ch('ACC-06-C','Apex',50000,110,'blown',20,{cpf});
    ch('ACC-07-C','Topstep',50000,150,'blown',5);ch('ACC-08-C','Topstep',50000,140,'blown',7);ch('ACC-09-C','Topstep',50000,130,'blown',9);ch('ACC-10-C','Topstep',50000,120,'blown',30);
    ch('ACC-11-C','Bulenox',25000,100,'passed',12);ch('ACC-12-C','Bulenox',25000,90,'passed',10);ch('ACC-13-C','Bulenox',25000,70,'active',0);
    A['ACC-01-F']={propFirm:'Apex',size:50000,phase:'funded',state:'active',sourceChallengeName:'ACC-01-C',createdAt:J(151),challenge:{target:3000,days:[]},funded:{target:250,days:[]}};
    [160,150,140,130,120,110].forEach((j,i)=>dep('a'+i,j,'Apex',24.9,'Achat · Intraday'));
    [150,140,130,120].forEach((j,i)=>dep('t'+i,j,'Topstep',150,'Achat'));
    [100,90,70].forEach((j,i)=>dep('b'+i,j,'Bulenox',15.75,'Achat'));
    dep('e1',50,'Apex',49.8,'Achat · Intraday');dep('e2',30,'Apex',80,'Reset du compte');dep('e3',28,'',99,'Abonnement Tradovate');
    dep('e4',25,'Apex',0,'Payé avec le solde de Apex 50K',{payeSolde:{compte:'Apex 50K',montant:24.9}});dep('e5',8,'Apex',59,'Activation du compte financé');
    pay.push({id:'p1',date:J(60),propfirm:'Apex',account:'ACC-01-F',amount:1000,comment:''},{id:'p2',date:J(35),propfirm:'Apex',account:'ACC-01-F',amount:800,comment:''},
      {id:'p3',date:J(10),propfirm:'Apex',account:'ACC-01-F',amount:900,comment:''});
  }else if(mode==='court'){
    // un seul challenge terminé, un payout : l'historique est court
    ch('ACC-01-C','Lucid',50000,60,'passed',12);
    A['ACC-01-F']={propFirm:'Lucid',size:50000,phase:'funded',state:'active',sourceChallengeName:'ACC-01-C',createdAt:J(47),challenge:{target:3000,days:[]},funded:{target:250,days:[]}};
    dep('l0',60,'Lucid',110,'Achat');
    pay.push({id:'q1',date:J(10),propfirm:'Lucid',account:'ACC-01-F',amount:800,comment:''});
  }
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:exp,payouts:pay},accounts:A}));
  window._sauve=null;window._nSauve=0;
  window.saveUserData=async function(d){userDataCache=d;window._nSauve++;window._sauve=JSON.stringify(d)};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  try{localStorage.removeItem('jd-rv')}catch(e){}
  RV.plie=false;RV.livre=false;RV.flip='';RV.sim=0;RV.fus={};RV.scN=3;
  switchView('home');switchView('sim');
},mode);

await charger('complet');
await pause(2600);

// 1. Le pupitre de la cagnotte
let x=await X();
const pu=await p.evaluate(()=>{const q=s=>document.querySelector(s);return {salle:!!q('#view-sim.cy2-on #sim-hero #rv-salle[data-casse="non"]'),h:(q('#rv-salle .rv-s-h')||{}).textContent,
  avant:!!q('#sim-hero #rv-salle')&&q('#sim-hero #rv-salle').compareDocumentPosition(q('#cy2-salle'))&Node.DOCUMENT_POSITION_FOLLOWING,
  eur:(q('#rv-salle .rv-eur')||{}).textContent,form:(q('#rv-salle .rv-form')||{}).textContent,defaut:!!q('#rv-salle .rv-defaut'),
  cartes:[...document.querySelectorAll('#rv-salle .rv-pc')].map(c=>c.querySelector('.rv-pc-m').textContent+'|'+c.querySelector('.rv-pc-r').textContent),
  ks:[...document.querySelectorAll('#rv-salle .rv-k')].map(k=>k.querySelector('.cy2-k-h').textContent.trim()+'='+k.querySelector(':scope>b').textContent),
  up:document.querySelectorAll('#rv-salle .rv-ch-u').length,dn:document.querySelectorAll('#rv-salle .rv-ch-d').length,dnAtt:new Set([50,30,8].map(n=>new Date(Date.parse(todayISO()+'T12:00:00Z')-n*864e5).toISOString().slice(0,7))).size,ligne:!!q('#rv-salle .rv-ch-l path'),
  eurAtt:eurC(621.2/jdTaux(getUserData())),livre:!!q('#rv-livre'),simple:simFmt(621.2)}});
ok(pu.salle&&pu.h==='Ta cagnotte'&&pu.avant,'le pupitre « Ta cagnotte » (#rv-salle, data-casse="non") en haut de la page, avant celui du cycle');
ok(proche(x.bal,621.2)&&proche(x.mis,810)&&proche(x.parC,188.8)&&proche(x.recu,2700)&&proche(x.dep,188.8)&&x.poche===0,
  'la cagnotte à 30 % : 810 $ mis de côté − 188,80 $ payés = 621,20 $ (ni achats d’avant le premier payout, ni abonnement Tradovate, ni achat payé avec le solde) '+JSON.stringify([x.bal,x.mis,x.parC,x.dep]));
ok(proche(x.hors,123.9)&&x.horsN===2,'hors cagnotte : la plateforme (99 $) et l’achat payé avec le solde (24,90 $) '+JSON.stringify([x.hors,x.horsN]));
await pause(600);
ok(await dispoTexte()===pu.simple&&pu.eur.includes(pu.eurAtt),'en grand : '+(await dispoTexte())+', '+pu.eur.trim());
ok(/Mis de côté\s*\$810/.test(pu.form)&&/payé par la cagnotte\s*\$188\.80/.test(pu.form),'la formule : « '+pu.form.replace(/\s+/g,' ').trim()+' »');
ok(pu.defaut&&!x.pctChoisi&&x.pct===30&&!(await p.evaluate(()=>'reinvest' in getUserData())),'sans réglage : la part par défaut (30 %) est dite comme telle, et rien n’est écrit');
ok(pu.cartes.length===3&&/^\$900/.test(pu.cartes[0])&&/\$270 à la cagnotte/.test(pu.cartes[0].replace(/\.00/g,'')),'payout par payout : 3 cartes, la plus récente d’abord ('+pu.cartes[0]+')');
ok(pu.ks.length===6&&pu.ks[0]==='Payouts reçus=$2,700'&&/Ton rythme réel=7\s%/.test(pu.ks[5].replace(/\u00A0/g,' ')),'six instruments : '+pu.ks.join(' · '));
// les dépenses payées par la cagnotte (il y a 50, 30 et 8 jours) tombent sur deux ou trois mois selon le jour du mois
ok(pu.up===3&&pu.dn>=pu.dnAtt&&pu.ligne,'le grand livre en images : 3 mois de payouts, les dépenses sous l’axe, la cagnotte en trait ('+pu.up+' / '+pu.dn+', '+pu.dnAtt+' mois de dépenses attendus)');
await shot('haut');

// 1 bis. La forme simplifiée : ce qui explique ou redit passe dans une bulle, et reste lu par un lecteur d'écran
await aides();
const fs1=await p.evaluate(()=>{const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  const ks=qa('#rv-salle .rv-k'), reel=ks[ks.length-1];
  const pf=qa('#rv-perm .rv-pf').map(r=>({f:__n((r.querySelector('.rv-pf-f')||{}).textContent),cache:__cache(r.querySelector('.rv-pf-f')),tip:__tip(r.querySelector('.rv-pf-t'))}));
  const em=q('#rv-plan .cy2-st-t em');
  return {form:__cache(q('#rv-salle .rv-form')),libre:__cache(q('#rv-salle .rv-libre')),partD:__cache(q('#rv-salle .rv-part-d')),reel:__cache(q('#rv-salle .rv-reel')),
    formT:__n(q('#rv-salle .rv-form').textContent),partDT:__n(q('#rv-salle .rv-part-d').textContent),reelT:__n(q('#rv-salle .rv-reel').textContent),
    tipDispo:__tip('#rv-salle .rv-dispo'),tipPart:__tip('#rv-part-t'),tipReel:__tip(reel),
    poLab:__tip('#rv-salle .rv-po .cy2-lab'),poSr:__cache(q('#rv-salle .rv-po .cy2-lab .cy2-sr')),
    permV:__vis(q('#rv-perm .cy2-st-t em[aria-hidden="true"]')),permH:__tip('#rv-perm-t'),permSr:__n((q('#rv-perm .cy2-st-t em.cy2-sr')||{}).textContent),pf,
    phraseV:__vis(em),phraseT:__n(em.textContent),
    pqB:(q('#rv-plan .rv-pq-b')||{getAttribute:()=>null}).getAttribute('aria-expanded'),pqL:q('#rv-pq-l')&&q('#rv-pq-l').hidden,pqVu:q('#rv-pq-l')?getComputedStyle(q('#rv-pq-l')).display:'',
    pqN:qa('#rv-pq-l li').length,pqEm:__n((q('#rv-plan .rv-pq-b em')||{}).textContent),pqAp:qa('#rv-plan .rv-pq-ap>span').length,
    vu:__vis(document.getElementById('rv'))}});
ok(fs1.form&&fs1.libre&&fs1.partD&&fs1.reel,'la formule, « tout est libre », l’exemple de la part et le rythme réel : hors de la vue, lus par un lecteur d’écran');
ok(/^Mis de côté \$810 − payé par la cagnotte \$188\.80\./.test(fs1.tipDispo)&&/tout est libre pour le plan proposé/.test(fs1.tipDispo)&&/Mis de côté\s*\$810/.test(fs1.formT),
  'dans la bulle du chiffre : « '+fs1.tipDispo+' »');
ok(fs1.tipPart===fs1.partDT&&/repartent en comptes/.test(fs1.tipPart),'l’exemple de la part, dans la bulle de son titre : « '+fs1.tipPart+' »');
ok(fs1.tipReel===fs1.reelT&&/^Ton rythme réel : tes achats ont pris 7 % de tes payouts — moins que ta part : la cagnotte grossit\.$/.test(fs1.tipReel),'le rythme réel, dans la bulle de son instrument : « '+fs1.tipReel+' »');
ok(fs1.poLab==='Un clic sur la part la règle pour ce payout seul'&&fs1.poSr,'« Payout par payout » : la consigne dans la bulle du titre');
ok(/^\$[\d,.]+ à engager$/.test(fs1.permV)&&/combien de comptes ta cagnotte paie, firme par firme/.test(fs1.permH)&&fs1.permH===fs1.permSr,'ce que tes payouts te permettent : « '+fs1.permV+' » en vue, la phrase dans la bulle du titre');
ok(fs1.pf.length>=3&&fs1.pf.every(r=>r.cache&&r.f&&r.tip.includes(r.f)),'les faits de chaque firme (« '+(fs1.pf[0]||{}).f+' ») : dans la bulle de son verdict, lus par un lecteur d’écran');
ok(/\.$/.test(fs1.phraseV)&&!/Garde/.test(fs1.phraseV)&&/Garde \$[\d,.]+ en réserve/.test(fs1.phraseT),'la phrase du plan : « '+fs1.phraseV+' » en vue ; la réserve, redite au pied du plan, pour un lecteur d’écran');
ok(fs1.pqB==='false'&&fs1.pqL&&fs1.pqVu==='none'&&fs1.pqN>=5&&fs1.pqEm===fs1.pqN+' raisons'&&fs1.pqAp===fs1.pqN,'« Pourquoi ce plan » replié : « '+fs1.pqEm+' » et leurs symboles');
for(const t of ['repartent en comptes','Ton rythme réel : tes achats','un clic sur la part','combien de comptes ta cagnotte paie','payé par la cagnotte $','validés sur','tout est libre'])
  ok(!fs1.vu.includes(t),'hors de la vue : « '+t+' »');
// la bulle, au survol
await p.hover('#rv-salle .rv-dispo');await pause(250);
const bul=await p.evaluate(()=>{const b=document.querySelector('.cpf-tip.on');return b?__n(b.textContent):''});
ok(bul===fs1.tipDispo,'au survol du chiffre, la bulle : « '+bul+' »');
await p.mouse.move(2,2);
// « Pourquoi ce plan » se déplie (souris), reste ouvert au redessin et sur l'appareil, puis se replie (clavier)
await p.click('#rv-plan .rv-pq-b');await pause(500);
let pq=await p.evaluate(()=>({e:document.querySelector('#rv-plan .rv-pq-b').getAttribute('aria-expanded'),l:!document.getElementById('rv-pq-l').hidden&&getComputedStyle(document.getElementById('rv-pq-l')).display!=='none',
  ls:localStorage.getItem('jd-rv'),f:document.activeElement&&document.activeElement.getAttribute('data-cy'),li:[...document.querySelectorAll('#rv-pq-l li')].filter(l=>l.getBoundingClientRect().height>10).length}));
ok(pq.e==='true'&&pq.l&&pq.li>=5&&/"pq":true/.test(pq.ls)&&pq.f==='rv:pq','déplié : '+pq.li+' raisons en vue, gardé sur l’appareil, le focus reste sur le bouton');
await p.evaluate(()=>renderSim());await pause(300);
ok(await p.evaluate(()=>!document.getElementById('rv-pq-l').hidden),'un redessin le garde ouvert');
await p.focus('#rv-plan .rv-pq-b');await p.keyboard.press('Enter');await pause(500);
pq=await p.evaluate(()=>({e:document.querySelector('#rv-plan .rv-pq-b').getAttribute('aria-expanded'),h:document.getElementById('rv-pq-l').hidden,ls:localStorage.getItem('jd-rv'),f:document.activeElement&&document.activeElement.getAttribute('data-cy')}));
ok(pq.e==='false'&&pq.h&&/"pq":false/.test(pq.ls)&&pq.f==='rv:pq','Entrée le replie, le focus reste sur le bouton');
const mes1=await p.evaluate(()=>__vis(document.getElementById('rv')).length);
console.log('MESURE texte en vue de la cagnotte et des conseils : '+mes1+' caractères');

// 2. La part globale : choix rapides, clavier, souris
await p.click('#rv-salle .rv-chips button:nth-child(3)');await pause(700);
x=await X();
let sv=await p.evaluate(()=>JSON.parse(window._sauve||'{}').reinvest||null);
ok(x.pct===50&&sv&&sv.pct===50&&proche(x.bal,1161.2)&&!(await p.evaluate(()=>!!document.querySelector('#rv-salle .rv-defaut'))),'50 % : la cagnotte passe à 1 161,20 $, la part est enregistrée (data.reinvest.pct) '+JSON.stringify(sv));
await pause(700);
ok(await dispoTexte()==='$1,161.20','le chiffre a compté jusqu’à $1,161.20');
await p.focus('#rv-salle .rv-sl');
for(let i=0;i<5;i++)await p.keyboard.press('ArrowLeft');
const vivant=await p.evaluate(()=>({v:document.querySelector('#rv-salle .rv-sl').getAttribute('aria-valuenow'),t:document.querySelector('#rv-salle .rv-part-v').textContent}));
await pause(900);
x=await X();
ok(vivant.v==='45'&&x.pct===45&&await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-cy')==='rv:sl'),'au clavier : ← ×5 → 45 % (en direct, puis enregistré), le curseur garde le focus');
await p.keyboard.press('End');await pause(900);
ok((await X()).pct===100,'Fin → 100 %');
await p.keyboard.press('Home');await pause(900);
x=await X();
ok(x.pct===0&&proche(x.bal,59*0)&&x.poche>0,'Début → 0 % : la cagnotte est vide, les achats sont venus de ta poche ('+x.poche+' $)');
const bb=await (await p.$('#rv-salle .rv-sl-p')).boundingBox();
await p.mouse.move(bb.x+bb.width*.3,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(bb.x+bb.width*.6,bb.y+bb.height/2,{steps:4});
const glisse=await p.evaluate(()=>+document.querySelector('#rv-salle .rv-sl').getAttribute('aria-valuenow'));
await p.mouse.up();await pause(900);
x=await X();
ok(Math.abs(glisse-60)<=3&&x.pct===glisse,'à la souris : le curseur suit le geste ('+glisse+' %) et l’enregistre au lâcher');
await p.click('#rv-salle .rv-chips button:nth-child(2)');await pause(800);
ok((await X()).pct===30,'retour à 30 %');

// 3. Payout par payout : la carte se retourne
await p.evaluate(()=>{[...document.querySelectorAll('#rv-salle .rv-pc')][1].querySelector('.rv-pc-pt').click()});await pause(500);
let dos=await p.evaluate(()=>({dos:!!document.querySelector('#rv-salle .rv-pc.dos'),f:document.activeElement&&document.activeElement.closest('.rv-pc.dos')!==null,
  ch:document.querySelectorAll('#rv-salle .rv-pc.dos .rv-pc-ch [role=radio]').length}));
ok(dos.dos&&dos.f&&dos.ch===5,'un clic sur la part retourne la carte : 0 / 25 / 50 / 75 / 100 %, le focus y est');
await p.click('#rv-salle .rv-pc.dos .rv-pc-ch button:nth-child(5)');await pause(700);
x=await X();sv=await p.evaluate(()=>JSON.parse(window._sauve||'{}').reinvest||null);
ok(x.par.p2===100&&sv.parPayout.p2===100&&proche(x.bal,1181.2),'le payout de 800 $ à 100 % : la cagnotte passe à 1 181,20 $ (data.reinvest.parPayout)');
await p.click('#rv-salle .rv-pc.dos .rv-pc-st button.m');await pause(700);
ok((await X()).par.p2===95,'− : 95 % pour ce payout seul');
await p.click('#rv-salle .rv-pc.dos .rv-pc-g');await pause(700);
x=await X();
ok(!('p2' in x.par)&&proche(x.bal,621.2),'« Part globale » : le payout suit de nouveau la part globale');
await p.keyboard.press('Escape');await pause(500);
ok(!(await p.evaluate(()=>!!document.querySelector('#rv-salle .rv-pc.dos'))),'Échap remet la carte à l’endroit');
// global 0 %, le dernier payout à 50 % : 391 $ (les deux premiers achats avancés par ta part)
await p.evaluate(()=>simPersist(d=>rvEcrire(d,{pct:0,parPayout:{p3:50}})));await pause(500);
x=await X();
ok(proche(x.bal,391)&&proche(x.parC,59)&&proche(x.poche,129.8),'0 % partout sauf 50 % sur le dernier payout : 391 $ ; 129,80 $ avancés par ta part, 59 $ payés par la cagnotte '+JSON.stringify([x.bal,x.parC,x.poche]));
await p.evaluate(()=>simPersist(d=>rvEcrire(d,{pct:30,parPayout:{}})));await pause(500);

// 4. Le grand livre : mouvement par mouvement, repartir de zéro
await p.click('#rv-salle .rv-livre-b');await pause(600);
const lv=await p.evaluate(()=>({n:document.querySelectorAll('#rv-livre .rv-lv-r').length,h:document.querySelectorAll('#rv-livre .rv-lv-r.h').length,
  p:document.querySelectorAll('#rv-livre .rv-lv-r.p').length,txt:document.getElementById('rv-livre').textContent,exp:document.querySelector('#rv-salle .rv-livre-b').getAttribute('aria-expanded')}));
ok(lv.n===8&&lv.p===3&&lv.h===2&&lv.exp==='true'&&/Payé avec le solde/.test(lv.txt)&&/Hors cagnotte/.test(lv.txt),'le grand livre : 8 mouvements depuis le premier payout (3 payouts, 2 hors cagnotte), le plus récent d’abord');
const lvf=await p.evaluate(()=>({tip:__tip('#rv-livre-t'),sr:__cache(document.querySelector('#rv-livre .cy2-st-t em.cy2-sr')),srT:__n((document.querySelector('#rv-livre .cy2-st-t em.cy2-sr')||{}).textContent)}));
ok(/^Chaque payout y verse sa part/.test(lvf.tip)&&/hors cagnotte/.test(lvf.tip)&&lvf.sr&&lvf.tip===lvf.srT,'sa phrase dans la bulle du titre, lue par un lecteur d’écran');
await shot('livre');
await p.click('#rv-livre [data-cy="rv:depuis:auj"]');const tz=await confirmer();
x=await X();
ok(/Repartir de zéro/.test(tz)&&x.depuis===(await p.evaluate(()=>todayISO()))&&x.bal===0,'« Repartir de zéro » (fenêtre maison) : la cagnotte repart de 0 $ aujourd’hui');
await p.click('#rv-livre [data-cy="rv:depuis:tout"]');await pause(600);
x=await X();
ok(!x.depuis&&proche(x.bal,621.2),'« Reprendre tout l’historique » : 621,20 $ reviennent');
await p.click('#rv-livre .rv-x');await pause(400);

// 5. Les conseils
x=await X();
const today=await p.evaluate(()=>todayISO());
// le délai d'un verdict, lu sur les comptes eux-mêmes (l'app ramène au vendredi un jalon tombé un week-end)
const attDelai=await p.evaluate(()=>{const A=getUserData().accounts, L=[];Object.values(A).forEach(a=>{if(a.phase==='funded')return;const f=a.state==='passed'?a.passedAt:a.state==='blown'?a.blownAt:'';
  if(f)L.push(Math.round((Date.parse(String(f).slice(0,10)+'T12:00:00Z')-Date.parse(String(a.createdAt).slice(0,10)+'T12:00:00Z'))/864e5))});
  L.sort((a,b)=>a-b);const m=L.length>>1, med=L.length%2?L[m]:(L[m-1]+L[m])/2;return Math.round(Math.max(5,Math.min(30,med)))});
const dates=await p.evaluate(n=>[0,1,2].map(k=>k?rvPlus(todayISO(),k*n):todayISO()),attDelai);
const somme=x.P.tranches.reduce((a,t)=>a+t.total,0);
ok(!x.P.prudent&&x.H.apex.v==='privilegier'&&x.H.topstep.v==='ecarter'&&x.H.bulenox.v==='peu','les verdicts : Apex à privilégier (4 validés sur 6, ×8), Topstep à écarter (0 sur 4, 600 $ sans payout), Bulenox peu d’historique '+JSON.stringify(x.H));
ok(x.P.choix[0].fid==='apex'&&x.P.choix[0].taille===50000&&x.P.ecartees.includes('topstep')&&!x.P.choix.some(c=>c.fid==='topstep'),'le plan mise d’abord sur Apex (sa taille habituelle, 50K), écarte Topstep : '+x.P.choix.map(c=>c.fid+' '+c.taille+' @'+c.prix).join(', '));
const bx=x.P.choix.find(c=>c.fid==='bulenox');
ok(bx&&bx.taille===25000,'chez Bulenox, la taille qu’il y a validée (25K : jamais de 50K là-bas) plutôt que sa taille habituelle : '+(bx?bx.taille+' @'+bx.prix:'absente'));
ok(x.P.res===20&&proche(x.P.reserve,124.24)&&proche(x.P.E,496.96)&&x.P.total<=x.P.E+.01&&proche(somme,x.P.total),'réserve de 20 % (124,24 $), 496,96 $ à engager, '+x.P.total+' $ engagés');
ok(x.P.delai===attDelai&&x.P.tranches.length===3&&x.P.tranches.every((t,k)=>t.quand===dates[k]&&t.comptes>=1),'3 tranches au rythme de ses verdicts (médiane '+attDelai+' jours, jamais un week-end) : '+x.P.tranches.map(t=>t.quand+' '+t.comptes+' comptes '+t.total+' $').join(' · '));
// le coût de chaque tranche est celui que le cycle calculera (tarif de pack compris)
const exact=await p.evaluate(()=>{const P=rvCalc(null).P;return P.tranches.every(t=>Math.abs(t.total-t.lignes.reduce((a,l)=>a+l.n*rvPu(l.x,l.n),0))<.011)&&P.total<=P.E+.01});
ok(exact,'chaque tranche au prix réel, tarif de pack compris, et le total ne dépasse jamais la somme à engager');
const apexCap=await p.evaluate(()=>{const c=rvCalc(null).P.choix.find(c=>c.x.fid==='apex');return c&&c.cap});
ok(apexCap===19&&x.P.tranches.reduce((a,t)=>a+t.firmes.length,0)>0,'Apex « 20 PA max » selon le comparateur, 1 compte en cours : 19 au plus dans le plan');
const ui=await p.evaluate(()=>({trc:[...document.querySelectorAll('#rv-plan .rv-trc')].map(t=>t.querySelector('.rv-trc-n').textContent+'|'+t.querySelector('.rv-trc-h em').textContent+'|'+t.querySelector('.rv-trc-v b').textContent),
  pq:[...document.querySelectorAll('#rv-plan .rv-pq li')].map(l=>l.textContent),perm:[...document.querySelectorAll('#rv-perm .rv-pf')].map(r=>r.querySelector('.rv-pf-t b').textContent+'|'+r.querySelector('.rv-v').textContent),
  phrase:document.querySelector('#rv-plan .cy2-st-t em').textContent,cta:(document.querySelector('#rv-plan .rv-cta .cy2-b1')||{}).textContent}));
ok(ui.trc.length===3&&/^Tranche 1\|Maintenant\|/.test(ui.trc[0])&&/^Tranche 2\|Vers le /.test(ui.trc[1]),'à l’écran : '+ui.trc.join(' · '));
// (les firmes sous leur nom officiel au comparateur : « Apex » se lit « Apex Trader Funding », « Top Step » « Topstep », firmes.mjs)
ok(ui.pq.some(t=>/Apex Trader Funding : tu y as validé 4 challenges sur 6 terminés et reçu \$2,700 pour \$338\.20 dépensés/.test(t))&&ui.pq.some(t=>/Écartée pour l’instant : Topstep — 0 validé sur 4 terminés · \$600 dépensés, aucun payout/.test(t))
  &&ui.pq.some(t=>/médiane sur 12/.test(t))&&ui.pq.some(t=>/Réserve de 20/.test(t))&&ui.pq.some(t=>/ta taille habituelle \(10 challenges\)/.test(t))&&ui.pq.some(t=>/\$25K à \$[\d.]+ · ta taille chez Bulenox/.test(t)),
  'pourquoi ce plan, en chiffres : la firme qui réussit, celle qui échoue, la taille (habituelle, ou celle de la firme), le rythme, la réserve');
ok(/^Engage \$[\d.,]+ en 3 tranches/.test(ui.phrase)&&/surtout chez Apex/.test(ui.phrase)&&/Créer les 3 tranches/.test(ui.cta),'la phrase du plan : « '+ui.phrase+' »');
ok(ui.perm[0]==='Apex Trader Funding|À privilégier'&&ui.perm.some(r=>r==='Topstep|À écarter'),'ce que tes payouts te permettent : '+ui.perm.join(' · '));
await shot('plan');
// réglages du plan : 2 tranches, réserve de 30 %
await p.click('#rv-plan [data-cy="rv:nt:2"]');await pause(600);
x=await X();
ok(x.P.tranches.length===2&&(await p.evaluate(()=>document.querySelectorAll('#rv-plan .rv-trc').length))===2,'Tranches 2 : le plan se recompose en 2 tranches');
await p.focus('#rv-plan [data-cy="rv:res:20"]');await p.keyboard.press('ArrowRight');await pause(700);
x=await X();
ok(x.P.res===30&&proche(x.P.reserve,186.36),'Réserve 30 % (au clavier, flèche) : 186,36 $ gardés');
await p.click('#rv-plan [data-cy="rv:nt:3"]');await pause(500);await p.click('#rv-plan [data-cy="rv:res:20"]');await pause(600);

// 6. Simuler un payout
await p.fill('#rv-plan [data-cy="rv:sim"]','2000');await p.keyboard.press('Enter');await p.evaluate(()=>document.activeElement&&document.activeElement.blur());await pause(600);
x=await X();
const sim=await p.evaluate(()=>({tag:!!document.querySelector('#rv-plan .rv-simtag'),dis:[...document.querySelectorAll('#rv-plan .rv-trc-b')].every(b=>b.disabled),cree:!!document.querySelector('#rv-plan .rv-cta .cy2-b1')}));
ok(proche(x.P.dispo,1221.2)&&sim.tag&&sim.dis&&!sim.cree,'un payout simulé de 2 000 $ : +600 $ dans le plan, « Simulation : rien n’est créé », boutons éteints');
await p.click('#rv-plan .rv-sim-x');await pause(500);
ok(proche((await X()).P.dispo,621.2),'la simulation retirée');

// 7. Créer les tranches
const avant=await X();
await p.click('#rv-plan .rv-cta .cy2-b1');const tc=await confirmer();
const cy=await p.evaluate(()=>{const d=getUserData();return {n:d.cycles.liste.length,act:d.cycles.actif,c:d.cycles.liste.map(c=>({id:c.id,nom:c.nom,rv:c.rv,n:c.lignes.reduce((a,l)=>a+l.n,0),
  ok:c.lignes.every(l=>d.catalogue[l.firm]&&d.catalogue[l.firm].offres.some(o=>o.id===l.offre))}))}});
ok(/Créer ces 3 tranches/.test(tc)&&cy.n===3&&cy.c.every((c,i)=>c.rv&&c.rv.cagnotte===true&&c.rv.t===i+1&&c.rv.grp===cy.c[0].rv.grp&&c.rv.quand===avant.P.tranches[i].quand&&c.ok)
  &&cy.act===cy.c[0].id&&/^Tranche 1 · /.test(cy.c[0].nom),'« Créer les 3 tranches » (fenêtre maison) : 3 cycles (le « Cycle 1 » vide devient la tranche 1), marqués rv, aux comptes du catalogue : '+cy.c.map(c=>c.nom+' '+c.n).join(' · '));
x=await X();
ok(proche(x.engage,avant.P.total)&&x.T.length===3&&x.T.every(o=>o.cag&&o.ach===0)&&x.P.tranches.length===0,'les 3 tranches réservent '+x.engage+' $ dans la cagnotte : le plan ne les propose pas une deuxième fois');
const apres=await p.evaluate(()=>({vide:(document.querySelector('#rv-plan .rv-plan-vide b')||{}).textContent,fr:document.querySelectorAll('#rv-tr .rv-fn').length,
  couv:(document.querySelector('#cy2-salle .rv-couv')||{}).textContent,res:[...document.querySelectorAll('#rv-salle .rv-k')][3].querySelector(':scope>b').textContent}));
ok(apres.vide==='Ta cagnotte est engagée'&&apres.fr===3&&/Payé par ta cagnotte · Tranche 1 · maintenant/.test(apres.couv||'')&&apres.res===await p.evaluate(v=>simFmt(v),avant.P.total),
  'le plan le dit (« '+apres.vide+' »), « Tes tranches » montre la frise, le pupitre du cycle : « '+(apres.couv||'').trim()+' »');
await p.evaluate(()=>document.getElementById('rv-tr').scrollIntoView({block:'start'}));await pause(900);
await shot('tranches',false);
const trf=await p.evaluate(()=>{const q=s=>document.querySelector(s);return {tip:__tip('#rv-tr-t'),sr:__cache(q('#rv-tr .cy2-st-t em.cy2-sr')),srT:__n((q('#rv-tr .cy2-st-t em.cy2-sr')||{}).textContent),
  ca:__tip('#rv-tr .rv-ca-t b'),caSr:__cache(q('#rv-tr .rv-ca-t em.cy2-sr')),caT:__n((q('#rv-tr .rv-ca-t em')||{}).textContent),vu:__vis(document.getElementById('rv-tr'))}});
ok(/^Une vague à la fois/.test(trf.tip)&&trf.sr&&trf.tip===trf.srT&&!trf.vu.includes('Une vague à la fois'),'« Tes tranches » : sa phrase dans la bulle du titre');
ok(trf.ca&&trf.ca===trf.caT&&trf.caSr,'« payé par ta cagnotte » : sa phrase dans la bulle de son titre (« '+trf.ca+' »)');

// 8. Les achats lus dans la comptabilité, « C'est acheté », clore
const prix1=await p.evaluate(()=>{const d=getUserData(), c=d.cycles.liste[0], l=c.lignes[0], o=d.catalogue[l.firm].offres.find(o=>o.id===l.offre), K=panierCalc(c), x=K.lignes[0];
  d.accounting.expenses.push({id:'achat-t1',date:todayISO(),propfirm:d.catalogue[l.firm].nom,account:'',price:o.prix,validated:false,paidOut:false,comment:'Achat'});renderSim();return {prix:o.prix,unit:x.total/x.l.n}});await pause(500);
x=await X();
ok(x.T[0].ach===1&&x.T[0].statut==='partielle'&&proche(x.engage,avant.P.total-prix1.unit),'une dépense du même compte (au prix normal, '+prix1.prix+' $), datée d’aujourd’hui : la tranche 1 compte 1 compte acheté, sa réserve baisse de '+prix1.unit+' $');
const b2=x.T[1].net, bal2=x.bal, eng2=x.engage;
await p.evaluate(id=>document.querySelector('#rv-tr [data-cy="rv:fa:'+id+'"]').click(),x.T[1].id);const ta=await confirmer();
x=await X();
const ajout=await p.evaluate(id=>getUserData().accounting.expenses.filter(e=>/Tranche 2/.test(e.comment||'')).length,x.T[1].id);
ok(/Ajouter ces achats/.test(ta)&&x.T[1].statut==='achetee'&&ajout===x.T[1].units&&proche(x.bal,bal2-b2)&&proche(x.engage,eng2-b2),'« C’est acheté » : '+ajout+' dépenses entrent en comptabilité, la tranche 2 est achetée, la cagnotte les paie (la part libre ne bouge pas)');
await p.evaluate(id=>document.querySelector('#rv-tr [data-cy="rv:fc:'+id+'"]').click(),x.T[2].id);await confirmer();
const x3=await X();
ok(x3.T[2].statut==='close'&&x3.T[2].engage===0&&proche(x3.engage,x.engage-x.T[2].engage),'clore la tranche 3 : ses comptes ne sont plus réservés');
await p.evaluate(id=>document.querySelector('#rv-tr [data-cy="rv:fc:'+id+'"]').click(),x.T[2].id);await pause(600);
ok((await X()).T[2].statut!=='close','« Rouvrir » la remet en attente');

// 9. Scinder et fusionner, sur une tranche connue : 6 Apex 50K au tarif de pack (dès 5 comptes d'une taille). Le plan
//    proposé change avec la date (les promos du comparateur) : la scission et la fusion se vérifient sur un cycle fixe.
await p.evaluate(id=>{const d=getUserData(), c=d.cycles.liste.find(c=>c.id===id), cat=d.catalogue;
  const pk=o=>Number(o.prix5)>0&&Number(o.prix5)<Number(o.prix);
  const k=Object.keys(cat).find(k=>cat[k].cpf&&cat[k].cpf.f==='apex'&&(cat[k].offres||[]).some(o=>pk(o)&&+o.taille===50000))||Object.keys(cat).find(k=>(cat[k].offres||[]).some(pk));
  const o=cat[k].offres.find(o=>pk(o)&&+o.taille===50000)||cat[k].offres.find(pk);
  c.lignes=[{id:'t1-pack',firm:k,offre:o.id,n:6,resets:0,actives:0}];},x.T[0].id);
await p.evaluate(id=>simCycleAller(id),x.T[0].id);await pause(1300);
const n1=await p.evaluate(()=>panierCalc().comptes);
await p.evaluate(()=>{rvScN(2)});await pause(300);
const ap=await p.evaluate(()=>({g:[...document.querySelectorAll('#rv-tr .rv-sc-g')].map(g=>g.querySelector('.rv-sc-gv').textContent),w:(document.querySelector('#rv-tr .rv-sc-w')||{}).textContent||'',
  wV:__vis(document.querySelector('#rv-tr .rv-sc-w')),wTip:__tip('#rv-tr .rv-sc-w'),
  att:rvScinderApercu(panierCalc(),2).map(g=>simFmt(g.total)),net:panierCalc().net}));
ok(ap.g.length===2&&ap.g.join()===ap.att.join()&&/coûte \$[\d.,]+ de plus : le tarif de pack/.test(ap.w),'l’aperçu de la scission au coût réel ('+ap.g.join(' + ')+' au lieu de '+ap.net+' $) : « '+ap.w.trim()+' »');
ok(/^Scindé, le cycle coûte \$[\d.,]+ de plus$/.test(ap.wV)&&/^Le tarif de pack/.test(ap.wTip),'en vue, le surcoût seul (« '+ap.wV+' ») ; sa raison dans la bulle');
await p.click('#rv-tr [data-cy="rv:sc"]');const ts=await confirmer();
let cs=await p.evaluate(()=>{const d=getUserData();return d.cycles.liste.map(c=>({id:c.id,nom:c.nom,n:c.lignes.reduce((a,l)=>a+l.n,0),rv:c.rv}))});
const moities=cs.filter(c=>/ · [12]\/2$/.test(c.nom));
ok(/Scinder/.test(ts)&&moities.length===2&&moities[0].n+moities[1].n===n1&&Math.abs(moities[0].n-moities[1].n)<=1&&moities.every(c=>c.rv&&c.rv.cagnotte)&&moities[1].rv.quand>moities[0].rv.quand,
  'scinder la tranche 1 ('+n1+' comptes) en 2 : '+moities.map(c=>c.nom+' '+c.n).join(' · '));
await p.evaluate(ids=>{RV.fus={};ids.forEach(id=>RV.fus[id]=1);renderSim()},moities.map(c=>c.id));await pause(300);
const fr=await p.evaluate(()=>(document.querySelector('#rv-tr .rv-fu-r')||{}).textContent||'');
ok(/Réunis : \d+ comptes pour \$[\d.,]+ — \$[\d.,]+ de moins : le tarif de pack joue/.test(fr),'la fusion, en aperçu : « '+fr.trim()+' »');
await p.click('#rv-tr [data-cy="rv:fu"]');const tf=await confirmer();
cs=await p.evaluate(()=>getUserData().cycles.liste.map(c=>({id:c.id,nom:c.nom,n:c.lignes.reduce((a,l)=>a+l.n,0)})));
ok(/Fusionner 2 cycles/.test(tf)&&cs.length===3&&cs.some(c=>c.id===moities[0].id&&c.n===n1&&/^Tranche 1 · [^/]+$/.test(c.nom))&&!cs.some(c=>c.id===moities[1].id),'fusionner les deux moitiés : un seul cycle de '+n1+' comptes, qui retrouve son nom');
// payer un cycle composé à la main par la cagnotte
await p.evaluate(async()=>{await simCycleAjouter();const d=getUserData(), k=Object.keys(d.catalogue).find(k=>d.catalogue[k].cpf&&d.catalogue[k].cpf.f==='lucid');simQte(k,d.catalogue[k].offres[0].id,1)});await pause(900);
const e0=(await X()).engage;
await p.click('#rv-tr [data-cy="rv:cag"]');await pause(700);
let mc=await p.evaluate(()=>{const c=simP(getUserData());return {rv:c.rv,net:panierCalc().net,sw:document.querySelector('#rv-tr .rv-sw').getAttribute('aria-checked')}});
ok(mc.rv&&mc.rv.cagnotte===true&&mc.sw==='true'&&proche((await X()).engage,e0+mc.net),'« payé par ta cagnotte » sur un cycle composé à la main : ses '+mc.net+' $ y sont réservés');
await p.click('#rv-tr [data-cy="rv:cag"]');await pause(700);
mc=await p.evaluate(()=>({rv:simP(getUserData()).rv}));
ok(!mc.rv&&proche((await X()).engage,e0),'et désactivé : il redevient un cycle simple');
const couv=await p.evaluate(()=>(document.querySelector('#cy2-salle .rv-couv')||{}).textContent||'');
ok(/Ta cagnotte : \$[\d,.]+ libres · ce cycle (en prendrait \d+ %|la dépasse de \$[\d,.]+)/.test(couv.replace(/\u00A0/g,' ')),'le pupitre du cycle : « '+couv.trim()+' »');

// 10. Les données gardées
const dd=await p.evaluate(()=>{const s=window._sauve, d=JSON.parse(s);return {undef:/undefined/.test(s),r:d.reinvest,rv:d.cycles.liste.filter(c=>c.rv).length,same:JSON.stringify(JSON.parse(s))===s}});
ok(dd.r&&dd.r.v===1&&dd.r.pct===30&&dd.r.tranches===3&&dd.r.reserve===20&&dd.rv>=3&&!dd.undef&&dd.same,'gardé dans users/{uid} : reinvest '+JSON.stringify(dd.r)+', '+dd.rv+' cycles rv, aucun undefined');

// 11. Le plan replié
await p.click('#rv-plan .rv-plier');await pause(500);
const pl=await p.evaluate(()=>({plie:!!document.querySelector('#rv .rv-plie'),plan:!!document.getElementById('rv-plan'),ls:localStorage.getItem('jd-rv'),f:document.activeElement&&document.activeElement.getAttribute('data-cy')}));
ok(pl.plie&&!pl.plan&&/"plie":true/.test(pl.ls)&&pl.f==='rv:deplier','replier le plan : une bande le résume, le choix est gardé sur l’appareil, le focus suit');
await p.click('#rv .rv-plie .cy2-b2');await pause(500);
ok(await p.evaluate(()=>!!document.getElementById('rv-plan')),'« Voir le plan et les conseils » le rouvre');

// 12. Rien qui déborde, règles de la maison
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)});await pause(1200);
let d=await deborde();ok(!d.length,W+'×'+H+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
let rm=await reglesMaison();ok(!rm.title&&!rm.natif,'aucune bulle title, aucune case, liste ou curseur natifs');
if(W<860)ok(!rm.petits.length,'cibles d’au moins 40 px au doigt '+(rm.petits.length?JSON.stringify(rm.petits):''));
await shot('page',true);

// 13. Un historique court : base prudente
await charger('court');await pause(2200);
x=await X();
const pr=await p.evaluate(()=>({pill:!!document.querySelector('#rv-plan h2 .rv-v.peu'),pq:[...document.querySelectorAll('#rv-plan .rv-pq li')].map(l=>l.textContent),
  tip:(document.querySelector('#rv-plan h2 .rv-v.peu')||{getAttribute:()=>''}).getAttribute('data-tip')}));
ok(/^Ton historique est encore court \(1 challenge terminé, 1 payout\) : base prudente/.test(pr.tip||''),'« Base prudente » : sa raison dans sa bulle (« '+pr.tip+' »)');
ok(x.P.prudent&&x.P.res===30&&proche(x.bal,240)&&x.P.choix.length>0&&x.P.choix.every(c=>c.taille<=50000)&&x.P.tranches.every(t=>t.comptes<=3)&&pr.pill
  &&pr.pq.some(t=>/Ton historique est encore court \(1 challenge terminé, 1 payout\)/.test(t)),'historique court : base prudente (réserve de 30 %, 50K au plus, 3 comptes au plus par tranche) : '+x.P.choix.map(c=>c.fid+' '+c.taille).join(', '));
await shot('prudent');
// « Créer la tranche 1 » seule : la suite du plan attend son verdict, et sa numérotation continue
if(x.P.tranches.length>1){
  await p.click('#rv-plan [data-cy="rv:cr1"]');const t1t=await confirmer();
  const c1=await p.evaluate(()=>getUserData().cycles.liste.map(c=>({nom:c.nom,rv:c.rv})));
  const x1=await X();
  const suite=await p.evaluate(([q,n])=>rvPlus(q,n),[c1[0].rv.quand,x1.P.delai]);
  ok(/Créer la tranche 1/.test(t1t)&&c1.length===1&&c1[0].rv.t===1&&(!x1.P.tranches.length||(x1.P.tranches[0].t===2&&x1.P.tranches[0].quand===suite)),
    'créer la tranche 1 seule : la suite du plan devient la tranche 2, '+(x1.P.tranches.length?'vers le '+x1.P.tranches[0].quand+' (après le verdict de la 1)':'rien de plus à engager'));
}
d=await deborde();ok(!d.length,'base prudente : rien ne déborde '+(d.length?JSON.stringify(d):''));

// 14. Aucun payout : la cagnotte attend, la simulation montre déjà le plan
await charger('vide');await pause(2200);
const vd=await p.evaluate(()=>({vide:!!document.querySelector('#rv-salle.t-vide'),t:(document.querySelector('#rv-salle .rv-s-titre')||{}).textContent,part:!!document.querySelector('#rv-salle .rv-sl'),
  plan:(document.querySelector('#rv-plan .rv-plan-vide b')||{}).textContent,tr:!!document.getElementById('rv-tr')}));
ok(vd.vide&&vd.t==='Ta cagnotte se remplira à ton premier payout'&&vd.part&&vd.plan==='Pas encore de cagnotte'&&!vd.tr,'sans payout : le pupitre l’annonce, la part se règle déjà, le plan attend, « Tes tranches » n’a rien à montrer');
await p.fill('#rv-plan [data-cy="rv:sim"]','3000');await p.keyboard.press('Enter');await p.evaluate(()=>document.activeElement&&document.activeElement.blur());await pause(600);
x=await X();
ok(proche(x.P.dispo,900)&&x.P.tranches.length>0&&x.P.prudent&&await p.evaluate(()=>!!document.querySelector('#rv-plan .rv-simtag')),'un payout simulé de 3 000 $ : '+x.P.tranches.length+' tranches proposées en base prudente, rien n’est créé');
await shot('vide');
d=await deborde();rm=await reglesMaison();
ok(!d.length&&!rm.title&&!rm.natif&&(W>=860||!rm.petits.length),'sans payout : rien ne déborde, ni title ni natif'+(W<860?', cibles de 40 px':'')+(d.length||rm.petits.length?' '+JSON.stringify([d,rm.petits]):''));

// 15. Mouvement réduit : rien ne bouge
await charger('complet');await pause(3200);
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{switchView('home');switchView('sim')});await pause(500);
const calme=await p.evaluate(()=>({anim:document.getElementById('view-sim').classList.contains('cy2-anim'),
  run:[...document.querySelectorAll('#rv *,#rv-tr *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&parseFloat(s.animationDuration)>0}).length,
  vus:[...document.querySelectorAll('#rv .rv-pl')].every(e=>e.classList.contains('vu')&&getComputedStyle(e).opacity==='1'),dispo:document.querySelector('#rv-salle .rv-dispo').textContent}));
ok(!calme.anim&&!calme.run&&calme.vus&&calme.dispo==='$621.20','mouvement réduit : rien ne bouge, les plaques et le chiffre sont là '+JSON.stringify(calme));
await p.emulateMedia({reducedMotion:'no-preference'});

// 16. L'ancien thème n'a pas la partie
await p.evaluate(()=>jdDesign(false));await pause(700);
const v1=await p.evaluate(()=>({rv:!!document.getElementById('rv'),tot:!!document.querySelector('#sim-hero .sim-tot')}));
await p.evaluate(()=>jdDesign(true));await pause(700);
ok(!v1.rv&&v1.tot&&await p.evaluate(()=>!!document.getElementById('rv-salle')),'ancien thème : le rendu d’origine, sans la cagnotte ; le nouveau design la retrouve');

ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
