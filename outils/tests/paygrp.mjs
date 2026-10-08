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
ok(/payout groupé/.test(go1),'bouton : '+go1);
await p.waitForTimeout(300);await p.screenshot({path:S+'shots/paygrp_'+W+'.png'});
await p.click('#cpa [data-slot=go]');await p.waitForTimeout(150);
const l1=await p.evaluate(()=>CPA.lot.map(g=>({c:g.compte,pu:g.pu,n:(g.comptes||[]).length,gr:g.groupe,lib:g.libelle})));
ok(l1.length===1&&l1[0].pu===900&&l1[0].n===3&&l1[0].c==='PRO+ × 3'&&l1[0].gr==='g','un seul payout groupé au lot : '+JSON.stringify(l1));
// 2. Même montant pour chaque compte
await p.click('#cpa .cpa-grp');await p.waitForTimeout(100);   // désélectionne
await p.evaluate(()=>{cpaPCompte('P11-F');cpaPCompte('P14-F')});await p.waitForTimeout(100);
ok(await p.evaluate(()=>CPA.p.rep==='global'||CPA.p.rep==='chaque'),'deux comptes cochés à la main');
await p.click('#cpa .cpa-rep button:first-child');await p.waitForTimeout(100);
await p.fill('#cpa input[aria-label="Montant reçu"]','400');
await p.click('#cpa [data-slot=go]');await p.waitForTimeout(150);
const l2=await p.evaluate(()=>CPA.lot.map(g=>({c:g.compte,pu:g.pu,cs:g.comptes})));
ok(l2.length===2&&l2[0].pu===800&&l2[0].c==='2 comptes'&&l2[0].cs.join()==='TPT PRO+ 11,TPT PRO+ 14','même montant pour chaque compte : un payout groupé de 2 × 400 : '+JSON.stringify(l2[0]));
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
const r=await p.evaluate(()=>{const d=getUserData();return d.accounting.payouts.map(x=>({a:x.account,n:x.amount,b:x.brut,sp:x.split||0,auto:!!x.brutAuto,liens:cptaLiensDe(d,x.id).length}))});
ok(r.length===4&&r.every(x=>x.liens>=1),'4 payouts enregistrés (dont 2 groupés), chacun sorti de ses comptes : '+r.map(x=>x.a+':'+x.liens).join(' | '));
const rg=r.find(x=>x.n===900);
ok(rg&&rg.liens===3&&rg.b===1125&&rg.auto,'le payout groupé de 900 $ sort des 3 comptes (demandé 1125 estimé) : '+JSON.stringify(rg));
const parts=await p.evaluate(()=>['P11-F','P12-F','P13-F','P14-F'].map(k=>payoutsTotal(getUserData().accounts[k].funded)));
ok(parts.join()==='875,2375,375,500','parts par compte (300 → 375 et 400 → 500 à 80 %) : '+parts.join(' / '));
const r80=r.find(x=>x.n===800&&x.a==='TPT PRO+ 12');
ok(r80&&r80.sp===80&&r80.b===1000&&r80.auto,'split 80 % gardé sur la ligne, demandé 1000 calculé : '+JSON.stringify(r80));
const solde=await p.evaluate(()=>payoutsTotal(getUserData().accounts['P12-F'].funded));
ok(solde===1000+1000+375,'le compte TPT PRO+ 12 voit sortir ses demandés (1000 + 1000 + sa part 375 du groupe) : '+solde);
ok(await p.evaluate(()=>!cptaVersComptes(getUserData())),'au chargement, rien ne bouge (liens du groupe reconnus)');
// 4. Le registre : colonne Profit split
await p.evaluate(()=>{cpOnglet('g','pay');renderGlobal()});await p.waitForTimeout(500);
const th=await p.evaluate(()=>[...document.querySelectorAll('#tbl-payouts th')].map(t=>t.textContent).join('|'));
ok(/Profit split/.test(th),'colonne Profit split : '+th);
const id=await p.evaluate(()=>getUserData().accounting.payouts.find(x=>x.amount===900&&x.account==='TPT PRO+ 12').id);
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
// 5. Le payout groupé dans le registre et sur les fiches
const gid=await p.evaluate(()=>getUserData().accounting.payouts.find(x=>x.amount===900&&x.comptes).id);
await p.evaluate(()=>renderGlobal());await p.waitForTimeout(300);
const pas=await p.evaluate(gid=>{const e=document.querySelector(`#tbl-payouts tr[data-id="${gid}"] .pay-grp`);return e?e.textContent+'|'+e.getAttribute('data-tip'):''},gid);
ok(/🔗 3/.test(pas)&&/TPT PRO\+ 13/.test(pas),'pastille du groupe au registre : '+pas);
const inpA=`#tbl-payouts tr[data-id="${gid}"] input[aria-label="Montant reçu"]`;
const aRecu=await p.locator(inpA).count();
if(aRecu){await p.fill(inpA,'1200');await p.locator(inpA).dispatchEvent('change')}
else await p.evaluate(gid=>editRow('pay',gid,'amount','1200'),gid);
await p.waitForTimeout(300);
const p5=await p.evaluate(()=>['P11-F','P12-F','P13-F'].map(k=>payoutsTotal(getUserData().accounts[k].funded)));
ok(p5.join()==='1000,2625,500','reçu 1200 → 400 par compte, demandés recalculés : '+p5.join(' / '));
// Retirer la part d'un compte depuis la fiche : refusé, fenêtre maison
await p.evaluate(()=>{currentAccount='P13-F'});
await p.evaluate(()=>{const l=payoutsCompte(getUserData().accounts['P13-F'].funded);retirerPayout(l.findIndex(x=>x.groupe))});
await p.waitForTimeout(300);
const dlg=await p.evaluate(()=>{const o=[...document.querySelectorAll('.modal-overlay')].find(x=>/Payout groupé/.test(x.textContent)&&getComputedStyle(x).display!=='none');return o?o.textContent.slice(0,120):''});
ok(/Payout groupé/.test(dlg),'retirer une part : fenêtre « Payout groupé »');
await p.keyboard.press('Escape');await p.waitForTimeout(200);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.modal-overlay button')].find(b=>/Compris/.test(b.textContent)&&b.offsetParent);if(b)b.click()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>payoutsTotal(getUserData().accounts['P13-F'].funded))===500,'la part reste en place');
// Supprimer la ligne groupée : les 3 parts partent
await p.evaluate(gid=>delRow('pay',gid),gid);await p.waitForTimeout(200);
const p6=await p.evaluate(()=>['P11-F','P12-F','P13-F'].map(k=>payoutsTotal(getUserData().accounts[k].funded)));
ok(p6.join()==='500,2125,0','ligne supprimée : les parts quittent les 3 comptes : '+p6.join(' / '));
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs:'NO ERRORS');
await fin();
