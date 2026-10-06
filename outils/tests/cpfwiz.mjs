// Créer un compte depuis le comparateur : prop firm, formule, taille → tout se remplit.
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8377,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.accept()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  ESSAI_DD=false;
  window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');addAccount();
});
await p.waitForTimeout(400);
ok(await p.locator('#wiz-cf-f').count()===1,'liste des prop firms du comparateur');
await p.selectOption('#wiz-cf-f','alpha');await p.waitForTimeout(150);
ok(await p.locator('#wiz-cf-p').count()===1,'liste des formules d\'évaluation');
await p.selectOption('#wiz-cf-p','standard');await p.waitForTimeout(150);
await p.click('.wcf-t:has-text("$50K")');await p.waitForTimeout(150);
const att=await p.evaluate(()=>{const t=cpfFirme('alpha').evals.find(e=>e.id==='standard').tailles.find(x=>x.t===50000);return {obj:t.objectif,dd:t.dd,dll:t.dll,ddt:wcfDdType(t.ddType),clip:wcfClip(t.sizing),prix:cpfPrix(t)}});
const ws=await p.evaluate(()=>({size:wizState.size,firm:wizState.firm,obj:wizState.cTarget,dd:wizState.dd,dll:wizState.dll,ddt:wizState.ddType,clip:wizState.clip,prix:wizState.prix,achat:wizState.achat,
  recap:(document.querySelector('.wcf-recap')||{}).innerText||'',manuel:getComputedStyle(document.getElementById('wiz-manuel')).display}));
ok(ws.size===50000&&ws.firm==='Alpha Futures'&&ws.obj===att.obj&&ws.dd===att.dd&&ws.dll===(att.dll||0)&&ws.ddt===att.ddt&&ws.clip===att.clip&&ws.prix===att.prix,
  'tout prérempli : '+JSON.stringify({ws:Object.assign({},ws,{recap:undefined}),att}));
ok(/Objectif/.test(ws.recap)&&/Drawdown/.test(ws.recap)&&ws.manuel==='none','récapitulatif, saisie manuelle masquée');
await p.screenshot({path:S+'shots/cpfwiz_etape1_'+W+'.png'});
await p.click('#size-picker-confirm');await p.waitForTimeout(150);
ok(await p.evaluate(()=>getComputedStyle(document.getElementById('wiz-firm-bloc')).display==='none'),'étape 2 : la prop firm n\'est plus à choisir');
await p.click('.wiz-nb .wiz-pm:last-child');
await p.click('#size-picker-confirm');await p.waitForTimeout(150);
ok(await p.evaluate(a=>Number(document.getElementById('wiz-ctarget').value)===a,att.obj),'étape 3 : objectif prérempli');
await p.click('#size-picker-confirm');await p.waitForTimeout(150);
ok(await p.evaluate(a=>Number(document.getElementById('wiz-dd').value)===a.dd&&Number(document.getElementById('wiz-clip').value)===a.clip,att),'étape 4 : drawdown et contrats préremplis');
ok(await p.locator('#wiz-achat .cpf-sw.on').count()===1,'achat en comptabilité proposé (activé)');
await p.screenshot({path:S+'shots/cpfwiz_regles_'+W+'.png'});
await p.click('#size-picker-confirm');await p.waitForTimeout(300);
const cr=await p.evaluate(()=>{const d=getUserData();return {acc:Object.values(d.accounts).map(a=>({firm:a.propFirm,size:a.size,obj:a.challenge.target,dd:a.drawdown,ddt:a.ddType,dll:a.dailyLoss,cpf:a.cpf&&a.cpf.p,nom:a.displayName,
  regles:a.rules.map(r=>r.label).join(',')})),dep:d.accounting.expenses.map(e=>e.price+'|'+e.propfirm+'|'+e.account)}});
ok(cr.acc.length===2&&cr.acc.every(a=>a.firm==='Alpha Futures'&&a.size===50000&&a.obj===att.obj&&a.dd===att.dd&&a.ddt===att.ddt&&a.cpf==='standard'),'2 comptes créés : '+JSON.stringify(cr.acc[0]));
ok(cr.dep.length===2&&cr.dep.every(x=>x.startsWith(att.prix+'|Alpha Futures|')),'2 achats en comptabilité : '+cr.dep.join(' ; '));
// Validation : la formule financée correspondante
const id=await p.evaluate(()=>Object.keys(getUserData().accounts)[0]);
await p.evaluate(id=>markChallengePassed(id),id);
await p.waitForSelector('.cpf-dlg [data-ok]');await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(400);
const fa=await p.evaluate(id=>{const d=getUserData();const a=Object.values(d.accounts).find(x=>x.sourceChallengeName===id);
  const f=cpfFirme('alpha'),fn=wcfFinPour(f,'standard'),t=fn.tailles.find(x=>x.t===50000);
  return {a:{cpf:a.cpf&&a.cpf.p,dd:a.drawdown,ddt:a.ddType,buf:a.buffer||0,dll:a.dailyLoss},att:{p:fn.id,dd:t.dd,ddt:wcfDdType(t.ddType),buf:wcfBuffer(t.buffer,50000)}}},id);
ok(fa.a.cpf===fa.att.p&&fa.a.dd===fa.att.dd&&fa.a.ddt===fa.att.ddt&&fa.a.buf===fa.att.buf,'financé créé à la validation, formule financée appliquée : '+JSON.stringify(fa));
// Financé direct : Apex, formule financée, buffer
await p.evaluate(()=>{openPhase('funded');addAccount()});await p.waitForTimeout(200);
await p.selectOption('#wiz-cf-f','apex');await p.waitForTimeout(100);
const fins=await p.evaluate(()=>[...document.querySelectorAll('#wiz-cf-p option')].map(o=>o.value).filter(Boolean));
ok(fins.join()===(await p.evaluate(()=>cpfFirme('apex').finances.filter(x=>(x.tailles||[]).length).map(x=>x.id).join())),'formules financées d\'Apex : '+fins.join(','));
await p.selectOption('#wiz-cf-p',fins[0]);await p.waitForTimeout(100);
await p.click('.wcf-t:has-text("$50K")');await p.waitForTimeout(150);
const ap=await p.evaluate(()=>({buf:wizState.buffer,att:wcfBuffer(cpfFirme('apex').finances[0].tailles.find(x=>x.t===50000).buffer,50000),recap:(document.querySelector('.wcf-recap')||{}).innerText||''}));
ok(ap.buf===ap.att&&/Buffer avant retrait/.test(ap.recap),'financé Apex : buffer de la formule ('+ap.buf+')');
await p.screenshot({path:S+'shots/cpfwiz_apex_'+W+'.png'});
// Autre prop firm : la saisie manuelle revient
await p.selectOption('#wiz-cf-f','_autre');await p.waitForTimeout(100);
ok(await p.evaluate(()=>getComputedStyle(document.getElementById('wiz-manuel')).display!=='none'&&!wizState.cpfRef),'« Autre prop firm » : saisie manuelle');
await p.evaluate(()=>closeSizePicker());
// Tailles de buffer lues dans les textes du comparateur
ok(await p.evaluate(()=>wcfBuffer('Buffer +$100 ($52,600 min)',50000)===2600&&wcfBuffer('Buffer initial ($2,100)',50000)===2100&&wcfBuffer('Safety net $26,100',25000)===1100&&wcfBuffer('Aucun',50000)===0),'lecture des buffers');
ok(natives===0,'aucune fenêtre native ('+natives+')');
console.log(errs.length?errs:'NO ERRORS');
await fin();
