// Lier des comptes dès leur création (assistant « + Ajouter compte »).
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8372,W,H,false);
p.on('dialog',d=>d.accept());
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');
});
await p.waitForTimeout(500);
const creer=async(n,choix,nom,taille)=>{
  await p.evaluate(()=>addAccount());
  await p.waitForSelector('#size-picker-overlay.active');
  await p.click(`#size-picker-choices .onb-choice[data-val="${taille||50000}"]`);
  await p.click('#size-picker-confirm');
  await p.selectOption('#wiz-firm',{label:'Apex'}).catch(()=>{});
  for(let i=1;i<n;i++)await p.click('.wiz-nb .wiz-pm:last-child');
  if(choix!=null){
    await p.click(`#wiz-lien .lk-wiz-o[data-v="${choix}"]`);
    if(nom)await p.fill('#wiz-lien-nom',nom);
  }
  await p.screenshot({path:S+'shots/lkwiz_'+n+'_'+W+'.png'});
  for(let s=0;s<3;s++)await p.click('#size-picker-confirm');
  await p.waitForTimeout(300);
};
// 1. Un seul compte, aucun groupe : pas de choix proposé
await p.evaluate(()=>addAccount());
await p.click('#size-picker-choices .onb-choice[data-val="50000"]');await p.click('#size-picker-confirm');
ok(await p.locator('#wiz-lien').count()===0,'un compte, aucun groupe : pas de choix');
await p.click('.wiz-nb .wiz-pm:last-child');
ok(await p.locator('#wiz-lien .lk-wiz-o').count()===2,'deux comptes : choix « ne pas lier » / « lier ensemble »');
await p.evaluate(()=>closeSizePicker());
// 2. Trois comptes liés ensemble
await creer(3,'nouveau','Apex trio');
const g=await p.evaluate(()=>getUserData().liens.map(l=>l.nom+':'+l.comptes.length));
ok(g.join()==='Apex trio:3','groupe créé avec les 3 comptes : '+g.join());
ok(await p.locator('.lk-pile .lk-pile-c').count()===3,'la pile apparaît dans « En cours »');
// 3. Un compte de plus, ajouté au groupe existant
const id=await p.evaluate(()=>getUserData().liens[0].id);
await creer(1,id);
ok(await p.evaluate(()=>getUserData().liens[0].comptes.length===4),'compte ajouté au groupe existant');
// 4. Deux comptes non liés : pas de nouveau groupe
await creer(2,'');
ok(await p.evaluate(()=>getUserData().liens.length===1&&Object.keys(getUserData().accounts).length===6),'deux comptes sans lien');
// 5. Dupliquer un compte d'un groupe : le groupe est proposé d'office
await p.evaluate(()=>dupliquerCompte(getUserData().liens[0].comptes[0]));
await p.waitForTimeout(200);
ok(await p.evaluate(id=>{const b=document.querySelector('#wiz-lien .lk-wiz-o.on');return !!b&&b.dataset.v===id},id),'duplication : le groupe d\'origine est présélectionné');
for(let s=0;s<3;s++)await p.click('#size-picker-confirm');
await p.waitForTimeout(300);
ok(await p.evaluate(()=>getUserData().liens[0].comptes.length===5),'copie ajoutée au groupe');
// 6. Les groupes de l'autre phase ne sont pas proposés
await p.evaluate(()=>{addAccount();wizState.type='funded';wizState.n=2;wizStep=1;wizApplySize(50000);renderWiz()});
const opts=await p.evaluate(()=>[...document.querySelectorAll('#wiz-lien .lk-wiz-o')].map(o=>o.dataset.v));
ok(opts.join()===',nouveau','funded : pas de groupe challenge proposé ('+opts.join('|')+')');
await p.evaluate(()=>closeSizePicker());
console.log(errs.length?errs:'NO ERRORS');
await fin();
