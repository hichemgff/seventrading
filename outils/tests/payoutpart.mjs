// « Ta part sort du compte » — demande de l'utilisateur, 27 octobre 2026 : « sur les comptes financés et live, il faut retirer
// les profits en prenant en compte le profit split : si j'ai fait 417 $ sur un live qui a un 90/10, il faut retirer, si je
// décide de signaler un payout, seulement les 90 %, pas la totalité ; adapte à toutes les prop firms et à tous les profit
// splits ».
//   1. le moteur : le retirable = ta part du gain (live TPT 90/10, financé 80/20 avec buffer, Apex à 100 %, « 100 % puis
//      90/10 » selon le rang) ; le gain à atteindre pour un payout visé ;
//   2. « Signaler un payout » : prérempli avec ta part (375,30 $), la phrase qui dit le profit et la part de la firme, le
//      profit split qui change le montant prérempli (pas un montant tapé), enregistré : le compte ne perd que ta part ;
//   3. la comptabilité : reçu = ta part, demandé = le profit, la part de la firme ; une ligne saisie dans la comptabilité
//      (ta part sort du compte), un payout groupé neuf, une ligne d'autrefois rattrapée au chargement (son sens d'avant) ;
//   4. un payout d'avant (sans « part ») garde son sens ; un payout de séance neuf ;
//   5. à l'écran : la carte, la fiche (l'anneau, la part de la firme, la liste), la feuille de la comptabilité.
//   node payoutpart.mjs [1440 900]
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8471,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
const att=ms=>p.waitForTimeout(ms);

// Les comptes : le live PRO+ de Take Profit Trader à +417 $ (l'exemple de l'utilisateur), un financé PRO (80/20, buffer =
// drawdown), un Apex (100 %), un Lucid Flex (90/10).
await p.evaluate(()=>{
  const d=getUserData(), j=(date,pl)=>({date,pl,status:pl>0?'validated':'failed'});
  d.accounts['TPT-L-F']={displayName:'TPT 50K live',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',live:true,
    drawdown:2000,ddType:'eod',cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},createdAt:'2026-10-01',challenge:{days:[]},funded:{days:[j('2026-10-20',417)],retraits:[]}};
  d.accounts['TPT-P-F']={displayName:'TPT 50K PRO',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',
    drawdown:2000,ddType:'trailing',cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},createdAt:'2026-10-01',challenge:{days:[]},funded:{days:[j('2026-10-14',2400),j('2026-10-15',1100)],retraits:[]}};
  d.accounts['APX-P-F']={displayName:'Apex 50K PA',propFirm:'Apex Trader Funding',size:50000,phase:'funded',state:'active',
    drawdown:2500,createdAt:'2026-10-01',challenge:{days:[]},funded:{days:[j('2026-10-14',2500),j('2026-10-15',900)],retraits:[]}};
  d.accounts['OLD-L-F']={displayName:'TPT 50K ancien',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',live:true,
    drawdown:2000,ddType:'eod',cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},createdAt:'2026-09-01',challenge:{days:[]},
    funded:{days:[j('2026-09-20',800)],retraits:[{date:'2026-09-21',montant:500,split:90,cpta:'pold'}]}};
  d.accounting.payouts.push({id:'pold',date:'2026-09-21',propfirm:'Take Profit Trader',account:'TPT 50K ancien',amount:450,brut:500,comment:'Payout signalé sur le compte · split 90 %'});
});

// ═══ 1. Le moteur ═══
let r=await p.evaluate(()=>{
  const A=getUserData().accounts, cyc=k=>{const C=fundedCycle(A[k],A[k].funded);return {libre:C.libre,dessus:C.dessus,s:C.s,lim:C.lim,need:C.need,P:C.P,B:C.B,etape:C.etape,gain:C.gain}};
  return {L:cyc('TPT-L-F'),P:cyc('TPT-P-F'),X:cyc('APX-P-F'),O:cyc('OLD-L-F'),sp:[splitDefaut(A['TPT-L-F'],0),splitDefaut(A['TPT-P-F'],0),splitDefaut(A['APX-P-F'],0)]};
});
ok(r.sp[0]===90&&r.sp[1]===80&&r.sp[2]===100,'les profit splits : live TPT 90, PRO 80, Apex 100 ('+r.sp+')');
ok(r.L.etape==='dispo'&&r.L.dessus===417&&Math.abs(r.L.libre-375.3)<.001&&r.L.s===.9&&r.L.lim==='split','le live TPT à +417 $ : retirable 375,30 $ (ta part de 90 %), pas 417 ('+JSON.stringify(r.L)+')');
ok(r.P.B>0&&Math.abs(r.P.libre-Math.min(r.P.dessus*.8,r.P.libre))<.01&&r.P.libre<=r.P.dessus*.8+.01,'le financé PRO 80/20 : au plus 80 % du gain au-dessus du buffer ('+JSON.stringify(r.P)+')');
ok(Math.abs(r.P.need-(r.P.B+r.P.P/.8))<.02||r.P.need>=r.P.B+r.P.P/.8-.02,'le gain à atteindre pour un payout de $'+r.P.P+' : le buffer + le payout ÷ 80 % ('+r.P.need+')');
ok(r.X.s===1&&!(r.X.lim==='split'),'Apex (100 %) : rien ne change ('+JSON.stringify(r.X)+')');
// « 100 % puis 90/10 » : le premier payout à 100 %, les suivants à 90 %.
r=await p.evaluate(()=>{const a={propFirm:'Essai',size:50000,phase:'funded',split:0,funded:{days:[]}};
  const t=splitPct('100 % puis 90/10',0), u=splitPct('100 % puis 90/10',2);return [t,u]});
ok(r[0]===100&&r[1]===90,'« 100 % puis 90/10 » : 100 au premier payout, 90 ensuite ('+r+')');

// ═══ 2. « Signaler un payout » ═══
await p.evaluate(()=>{window.__pr=signalerPayout('TPT-L-F')});await att(400);
r=await p.evaluate(()=>({v:document.querySelector('.cpf-dlg [data-k=montant]').value,lab:document.querySelector('.cpf-dlg .pf-champ').textContent,
  t:document.querySelector('.cpf-dlg .cpf-dlg-t').textContent,sp:document.querySelector('.cpf-dlg [data-k=split]').value}));
ok(r.v==='375.3'&&r.sp==='90','prérempli avec ta part : 375,30 $ (90 %) ('+r.v+')');
ok(/Ton payout/.test(r.lab),'le champ dit « Ton payout »');
ok(/\$375\.30/.test(r.t)&&/\$417/.test(r.t)&&/\$41\.70/.test(r.t)&&/reste dans le solde/.test(r.t),'la phrase : ta part, le profit et la part de la firme qui reste ('+r.t+')');
await p.screenshot({path:'shots/payoutpart_dialogue_'+W+'.png'});
await p.fill('.cpf-dlg [data-k=split]','80');await att(150);
r=await p.evaluate(()=>({v:document.querySelector('.cpf-dlg [data-k=montant]').value,t:document.querySelector('.cpf-dlg .cpf-dlg-t').textContent}));
ok(r.v==='333.6'&&/80 %/.test(r.t),'le profit split change : le montant prérempli suit (333,60 $ à 80 %)');
await p.fill('.cpf-dlg [data-k=split]','90');await att(150);
ok(await p.evaluate(()=>document.querySelector('.cpf-dlg [data-k=montant]').value==='375.3'),'et revient à 375,30 $ à 90 %');
await p.click('.cpf-dlg [data-ok]');await att(400);
r=await p.evaluate(async()=>{const ret=await window.__pr, d=getUserData(), a=d.accounts['TPT-L-F'], C=fundedCycle(a,a.funded);
  const row=d.accounting.payouts.find(x=>x.id===ret.cpta);
  return {ret,gain:C.gain,libre:C.libre,retenu:C.retenu,etape:C.etape,po:payoutsTotal(a.funded),row:row&&{amount:row.amount,brut:row.brut,pu:row.pu,comment:row.comment}}});
ok(r.ret&&r.ret.part===true&&r.ret.montant===375.3&&r.ret.split===90,'enregistré : un retrait de ta part, marqué part ('+JSON.stringify(r.ret)+')');
ok(Math.abs(r.po-375.3)<.001&&Math.abs(r.gain-41.7)<.001,'le compte ne perd que 375,30 $ : il reste 41,70 $ de gain (la part de la firme) ('+r.gain+')');
ok(r.retenu===41.7&&r.libre===0&&r.etape==='payout','les 41,70 $ de la firme ne se retirent pas : plus rien de retirable avant le prochain gain ('+JSON.stringify({retenu:r.retenu,libre:r.libre,etape:r.etape})+')');
ok(r.row&&r.row.amount===375.3&&r.row.brut===417&&r.row.pu===1,'la comptabilité : reçu 375,30 $, demandé 417 $ (le profit) ('+JSON.stringify(r.row)+')');
// Un montant tapé ne suit plus le profit split.
await p.evaluate(()=>{const d=getUserData();d.accounts['TPT-L-F'].funded.days.push({date:'2026-10-21',pl:600,status:'validated'});window.__pr2=signalerPayout('TPT-L-F')});await att(400);
await p.fill('.cpf-dlg [data-k=montant]','300');await att(100);
await p.fill('.cpf-dlg [data-k=split]','85');await att(150);
r=await p.evaluate(()=>({v:document.querySelector('.cpf-dlg [data-k=montant]').value,t:document.querySelector('.cpf-dlg .cpf-dlg-t').textContent}));
ok(r.v==='300'&&/85 %/.test(r.t),'un montant tapé reste tel quel quand le profit split change ('+r.t.slice(0,90)+')');
await p.evaluate(()=>{document.querySelector('.cpf-dlg [data-x]').click()});await att(300);
ok(await p.evaluate(async()=>(await window.__pr2)===null),'Annuler : rien n’est enregistré');
await p.evaluate(()=>{const d=getUserData();d.accounts['TPT-L-F'].funded.days.pop()});

// ═══ 3. La comptabilité ═══
r=await p.evaluate(()=>{const d=getUserData();
  // une ligne saisie dans la comptabilité (un geste) : ta part sort du compte
  const row={id:'pneuf',date:todayISO(),propfirm:'Take Profit Trader',account:'TPT 50K PRO',amount:400,comment:''};d.accounting.payouts.push(row);
  cptaBrutAuto(d,row);cptaLigneVersCompte(d,row,true);
  const r1=d.accounts['TPT-P-F'].funded.retraits.find(x=>x.cpta==='pneuf');
  // une ligne d'autrefois (septembre), pas encore reliée, rattrapée au chargement : son sens d'avant (le demandé sort)
  const old={id:'pvieux',date:'2026-09-05',propfirm:'Apex Trader Funding',account:'Apex 50K PA',amount:900,brut:1000,comment:''};d.accounting.payouts.push(old);
  cptaLigneVersCompte(d,old,false);
  const r2=d.accounts['APX-P-F'].funded.retraits.find(x=>x.cpta==='pvieux');
  // un payout groupé neuf : chaque compte perd sa part du reçu
  const g={id:'pgrp',date:todayISO(),propfirm:'Take Profit Trader',comptes:['TPT 50K PRO','TPT 50K ancien'],account:'Payout groupé',amount:600,comment:''};d.accounting.payouts.push(g);
  cptaBrutAuto(d,g);cptaLigneVersCompte(d,g,true);
  const gp=['TPT-P-F','OLD-L-F'].map(k=>d.accounts[k].funded.retraits.find(x=>x.cpta==='pgrp'));
  // la ligne d'un payout d'avant, retouchée : son sens d'avant (le demandé sort du compte)
  const po=d.accounting.payouts.find(x=>x.id==='pold');po.amount=360;po.brut=400;cptaLigneVersCompte(d,po,true);
  const r3=d.accounts['OLD-L-F'].funded.retraits.find(x=>x.cpta==='pold');
  return {r1,row:{pu:row.pu,brut:row.brut,auto:row.brutAuto},r2,gp,g:{pu:g.pu,brut:g.brut},r3}});
ok(r.r1&&r.r1.part===true&&r.r1.montant===400&&r.row.pu===1&&r.row.brut===500,'une ligne saisie dans la comptabilité : le compte perd ta part (400 $), le demandé est le profit (500 $ à 80 %) ('+JSON.stringify(r)+')');
ok(r.r2&&!r.r2.part&&r.r2.montant===1000,'une ligne d’autrefois rattrapée au chargement garde son sens : le demandé (1 000 $) sort du compte');
ok(r.gp[0]&&r.gp[1]&&r.gp.every(x=>x.part)&&r.gp[0].montant+r.gp[1].montant===600&&r.g.pu===1,'un payout groupé neuf : chaque compte perd sa part du reçu ('+JSON.stringify(r.gp.map(x=>x.montant))+')');
ok(r.r3&&!r.r3.part&&r.r3.montant===400,'la ligne d’un payout d’avant, retouchée : le demandé sort encore du compte (son sens d’avant)');
r=await p.evaluate(()=>{const d=getUserData(),a=d.accounts['OLD-L-F'],x=payoutsListe(a.funded).find(y=>y.cpta==='pold');return {pour:payoutPour(x),prof:payoutProfit(x)}});
ok(r.pour===360&&r.prof===400,'un payout d’avant : ta part = montant × split, le profit = son montant');

// ═══ 4. Un payout de séance neuf ═══
r=await p.evaluate(()=>{const d=getUserData();currentAccount='APX-P-F';currentPhase='funded';
  d.accounts['APX-P-F'].funded.days[1].date='2026-10-15';
  try{updateDay(1,'payout','700')}catch(e){return 'err '+e.message}
  const day=d.accounts['APX-P-F'].funded.days[1],row=d.accounting.payouts.find(x=>x.id===day.payoutCpta);
  return {part:day.payoutPart,amount:row&&row.amount,brut:row&&row.brut,pu:row&&row.pu}});
ok(r&&r.part===true&&r.amount===700&&r.brut===700&&r.pu===1,'un payout de séance neuf : marqué part, reçu = ta part (Apex à 100 % : 700 $) ('+JSON.stringify(r)+')');

// ═══ 5. À l'écran ═══
await p.evaluate(()=>{const d=getUserData();d.accounts['TPT-L-F'].funded.days.push({date:'2026-10-22',pl:300,status:'validated'});currentAccount=null;applyPhase('live');switchView('dashboard')});await att(900);
r=await p.evaluate(()=>{const c=[...document.querySelectorAll('.cpt-c')].find(x=>/TPT 50K live/.test(x.textContent));return c?{t:c.textContent.replace(/\s+/g,' '),w:c.offsetWidth,h:c.offsetHeight}:null});
ok(r&&/Retirable\s*\$270/.test(r.t),'la carte du live : retirable $270 (ta part du nouveau gain de 300 $, sans la part de la firme) ('+(r&&r.t.match(/Retirable[^A-Z]{0,40}/))+')');
ok(r&&r.w===320&&r.h===599,'la carte reste à 320 × 599');
await p.evaluate(()=>openAccountPage('TPT-L-F'));await att(1200);
await p.evaluate(()=>{const e=document.querySelector('.cpd-rt');if(e)e.scrollIntoView({block:'start'})});await att(900);
r=await p.evaluate(()=>{const s=document.querySelector('.cpd-rt');return s?s.textContent.replace(/\s+/g,' '):''});
ok(/La part de la firme/.test(r)&&/reste dans le solde/.test(r),'la fiche : « La part de la firme » reste dans le solde');
ok(/ta part · 90 %/.test(r),'la liste : « ta part · 90 % » sous le payout');
ok(!/pour toi/.test(r.match(/Payout n°1.{0,120}/)?.[0]||''),'plus de « pour toi » recalculé sur ta part');
await p.screenshot({path:'shots/payoutpart_fiche_'+W+'.png'});
ok(await p.evaluate(()=>!document.querySelector('[title]:not(svg title)')||[...document.querySelectorAll('[title]')].every(e=>e.closest('svg'))),'aucune bulle title');
ok(natives===0,'aucune boîte native ('+natives+')');
ok(!errs.length,'aucune erreur JS ('+JSON.stringify(errs).slice(0,300)+')');
await fin();
