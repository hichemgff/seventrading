// Payouts : plusieurs comptes (groupe linké), montant global réparti, profit split saisi (fenêtre et registre).
//   node paygrp.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8436,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const mk=(nom,x)=>Object.assign({propFirm:'Take Profit Trader',size:25000,phase:'funded',state:'active',live:true,displayName:nom,createdAt:'2026-08-01',
    challenge:{target:1500,days:[]},funded:{target:250,days:[Object.assign(emptyDay(),{date:'2026-09-01',pl:2000,status:'validated',validated:true})]}},x||{});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{'P11-F':mk('TPT PRO+ 11'),'P12-F':mk('TPT PRO+ 12'),'P13-F':mk('TPT PRO+ 13'),'P14-F':mk('TPT PRO+ 14')},
    liens:[{id:'g',nom:'PRO+ × 3',comptes:['P11-F','P12-F','P13-F']}]}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('compta-global');
});
await p.waitForTimeout(800);
await p.evaluate(()=>cpaOuvrir('rapide','g','pay'));await p.waitForSelector('#cpa.on');
await p.evaluate(()=>{const F=cpaFirmeDe('Take Profit Trader');cpaPFirme(F.id)});await p.waitForTimeout(200);
ok(await p.locator('#cpa .cpa-grp').count()===1,'le groupe linké est proposé');
// 1. Le groupe entier, montant global
await p.click('#cpa .cpa-grp');await p.waitForTimeout(150);
const g1=await p.evaluate(()=>({c:cpaPComptes().slice(),rep:CPA.p.rep,seg:document.querySelectorAll('#cpa .cpa-rep button').length}));
ok(g1.c.length===3&&g1.rep==='global'&&g1.seg===2,'groupe choisi : 3 comptes, montant global par défaut');
await p.fill('#cpa input[aria-label="Montant reçu"]','900');await p.waitForTimeout(100);
const go1=await p.textContent('#cpa [data-slot=go]');
ok(/Ajouter 3 payouts/.test(go1),'bouton : '+go1);
await p.waitForTimeout(300);await p.screenshot({path:S+'shots/paygrp_'+W+'.png'});
await p.click('#cpa [data-slot=go]');await p.waitForTimeout(150);
const l1=await p.evaluate(()=>CPA.lot.map(g=>g.compte+':'+g.pu));
ok(l1.length===3&&l1.every(x=>/:300$/.test(x)),'montant global réparti : '+l1.join(' | '));
// 2. Même montant pour chaque compte
await p.click('#cpa .cpa-grp');await p.waitForTimeout(100);   // désélectionne
await p.evaluate(()=>{cpaPCompte('P11-F');cpaPCompte('P14-F')});await p.waitForTimeout(100);
ok(await p.evaluate(()=>CPA.p.rep==='global'||CPA.p.rep==='chaque'),'deux comptes cochés à la main');
await p.click('#cpa .cpa-rep button:first-child');await p.waitForTimeout(100);
await p.fill('#cpa input[aria-label="Montant reçu"]','400');
await p.click('#cpa [data-slot=go]');await p.waitForTimeout(150);
const l2=await p.evaluate(()=>CPA.lot.slice(0,2).map(g=>g.compte+':'+g.pu));
ok(l2.length===2&&l2.every(x=>/:400$/.test(x))&&l2.some(x=>/14/.test(x)),'même montant pour chaque compte : '+l2.join(' | '));
// 3. Profit split saisi : demandé 1000 à 90 % → reçu 900
await p.evaluate(()=>{cpaPSans();cpaPCompte('P12-F')});await p.waitForTimeout(100);
await p.fill('#cpa input[aria-label="Profit split"]','90');
await p.fill('#cpa input[aria-label="Montant demandé"]','1000');await p.waitForTimeout(100);
const m3=await p.evaluate(()=>cpaPMontants());
ok(m3.recuE===900&&/90 %/.test(await p.textContent('#cpa [data-slot=split]')),'split saisi 90 % : reçu '+m3.recuE);
await p.click('#cpa [data-slot=go]');await p.waitForTimeout(150);
// et reçu 800 à 80 % (le demandé suivra le split)
await p.fill('#cpa input[aria-label="Profit split"]','80');
await p.fill('#cpa input[aria-label="Montant reçu"]','800');
await p.click('#cpa [data-slot=go]');await p.waitForTimeout(150);
const l3=await p.evaluate(()=>CPA.lot.slice(0,2).map(g=>({pu:g.pu,brut:g.brut,split:g.split})));
ok(l3[1].pu===900&&l3[1].brut===1000&&l3[0].pu===800&&l3[0].split===80&&!l3[0].brut,'lot : '+JSON.stringify(l3));
// Enregistrer
await p.click('#cpa .cpa-go');await p.waitForTimeout(700);
const r=await p.evaluate(()=>{const d=getUserData();return d.accounting.payouts.map(x=>({a:x.account,n:x.amount,b:x.brut,sp:x.split||0,auto:!!x.brutAuto,lien:!!cptaLienDe(d,x.id)}))});
ok(r.length===7&&r.every(x=>x.lien),'7 payouts enregistrés, chacun sorti de son compte');
const r80=r.find(x=>x.n===800);
ok(r80&&r80.sp===80&&r80.b===1000&&r80.auto,'split 80 % gardé sur la ligne, demandé 1000 calculé : '+JSON.stringify(r80));
const solde=await p.evaluate(()=>payoutsTotal(getUserData().accounts['P12-F'].funded));
const att=await p.evaluate(()=>getUserData().accounting.payouts.filter(x=>x.account==='TPT PRO+ 12').reduce((s,x)=>s+x.brut,0));
ok(solde===att&&solde===1000+1000+375,'le compte TPT PRO+ 12 voit sortir ses demandés (1000 + 1000 + 375 estimé à 80 %) : '+solde);
// 4. Le registre : colonne Profit split
await p.evaluate(()=>{cpOnglet('g','pay');renderGlobal()});await p.waitForTimeout(500);
const th=await p.evaluate(()=>[...document.querySelectorAll('#tbl-payouts th')].map(t=>t.textContent).join('|'));
ok(/Profit split/.test(th),'colonne Profit split : '+th);
const id=await p.evaluate(()=>getUserData().accounting.payouts.find(x=>x.amount===900).id);
const inp=`#tbl-payouts tr[data-id="${id}"] input[aria-label="Profit split"]`;
ok(await p.getAttribute(inp,'placeholder')==='90','split lu (demandé 1000 / reçu 900) : '+await p.getAttribute(inp,'placeholder'));
await p.fill(inp,'75');await p.locator(inp).dispatchEvent('change');await p.waitForTimeout(400);
const r4=await p.evaluate(id=>{const x=getUserData().accounting.payouts.find(r=>r.id===id);return {b:x.brut,sp:x.split,auto:!!x.brutAuto}},id);
ok(r4.b===1200&&r4.sp===75&&r4.auto,'split 75 % saisi au registre → demandé 1200 : '+JSON.stringify(r4));
ok(await p.evaluate(()=>payoutsTotal(getUserData().accounts['P12-F'].funded))===1200+1000+375,'le compte suit le nouveau demandé');
await p.evaluate(()=>{document.activeElement&&document.activeElement.blur();const e=document.querySelector('#tbl-payouts');e.scrollIntoView({block:'start'});window.scrollBy(0,-80)});await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/paygrp_registre_'+W+'.png'});
const inp2=`#tbl-payouts tr[data-id="${id}"] input[aria-label="Profit split"]`;
await p.fill(inp2,'');await p.locator(inp2).dispatchEvent('change');await p.waitForTimeout(400);
const r5=await p.evaluate(id=>{const d=getUserData();const x=d.accounting.payouts.find(r=>r.id===id);return {b:x.brut,sp:x.split,est:cptaBrutEstime(d,x)}},id);
ok(r5.sp===undefined&&r5.b===r5.est,'split effacé : le comparateur revient ('+JSON.stringify(r5)+')');
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs:'NO ERRORS');
await fin();
