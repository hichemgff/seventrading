// Séances repliées par défaut (le journal de la fiche) ; payouts des comptes → comptabilité.
// Ta part sort du compte (27 octobre 2026) : le payout signalé est ta part du profit ; c'est elle qui sort du solde et rejoint
// la comptabilité ; la part de la firme reste dans le compte.
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8378,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.accept()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const hier=parisNow();hier.setDate(hier.getDate()-1);const iso=isoDay(hier);window.__iso=iso;
  const tr=(id,t0,sec,sens,qty,ent,sor,brut,date)=>({id,sym:'MNQZ6',qty,sens,ent,sor,brut,date:date||iso,t0,t1:t0,sec});
  const trades=[tr('a','15:31:02',248,'L',2,21000.25,21010.25,40),tr('b','15:42:00',480,'S',2,21030,21020,40),tr('c','16:00:00',60,'L',1,21000,21010,20,'2026-10-01')];
  const fu=(firm,nom,x)=>Object.assign({propFirm:firm,size:50000,phase:'funded',state:'active',displayName:nom,createdAt:'2026-09-01',
    rules:[],challenge:{target:3000,days:[]},funded:{target:250,days:[Object.assign(emptyDay(),{date:iso,pl:2600,status:'validated',validated:true})],tv:{frais:1.3,trades,fraisJour:{}}}},x||{});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},
    accounting:{months:[],expenses:[{id:'e1',date:'2026-09-01',propfirm:'Apex Trader Funding',account:'Apex 50K',price:35,validated:false,paidOut:false,comment:''}],payouts:[]},accounts:{
    'ACC-01-F':fu('Apex Trader Funding','Apex 50K'),
    'ACC-02-F':fu('Ma firme inconnue','Inconnue 50K'),
  }}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('funded');openAccountPage('ACC-01-F');
});
await p.waitForTimeout(900);
// Le carnet n'a plus sa liste des séances (le journal les donne) : les séances du journal sont repliées à l'ouverture
const pl=await p.evaluate(()=>({tv:document.querySelectorAll('#tv-sec .tv-seance').length,j:[...document.querySelectorAll('#modal-days>.day-card')].map(c=>c.classList.contains('open'))}));
ok(pl.tv===0&&pl.j.length===1&&pl.j.every(x=>!x),'séances repliées à l\'ouverture : '+JSON.stringify(pl));
await p.click('#modal-days>.day-card .dc-sum');await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.querySelector('#modal-days>.day-card').classList.contains('open')),'un clic déplie la séance');
// Profit split lu dans le comparateur
const sp=await p.evaluate(()=>({t:splitTextes(getUserData().accounts['ACC-01-F']),d0:splitDefaut(getUserData().accounts['ACC-01-F'],0),inc:splitDefaut(getUserData().accounts['ACC-02-F'],0),
  a:splitPct('100% puis 90/10',0),b:splitPct('100% puis 90/10',1),c:splitPct('80/20 au-dessus de $4k de solde / 50/50 sous $4k (à tranches)',0),d:splitPct('progressif 75→100%',0),e:splitPct('100% (aucun split en Sim Funded)',0),f:splitPct('95/5',0)}));
ok(sp.t.length>0&&sp.d0>0&&sp.inc===100&&sp.a===100&&sp.b===90&&sp.c===80&&sp.d===75&&sp.e===100&&sp.f===95,'profit split : '+JSON.stringify(sp));
// Signaler un payout sur le compte
await p.evaluate(()=>{signalerPayout('ACC-01-F')});await p.waitForSelector('.cpf-dlg [data-k="montant"]');await p.waitForTimeout(400);
const vSplit=await p.inputValue('.cpf-dlg [data-k="split"]');
ok(Number(vSplit)===sp.d0,'split prérempli ('+vSplit+' %)');
await p.fill('.cpf-dlg [data-k="split"]','90');
await p.fill('.cpf-dlg [data-k="montant"]','1000');await p.waitForTimeout(100);
{const t=await p.textContent('.cpf-dlg .cpf-dlg-t');ok(/\$1,000/.test(t)&&/\$1,111\.11/.test(t)&&/\$111\.11/.test(t),'aperçu : ta part, le profit et la part de la firme : '+t)}
await p.waitForTimeout(600);await p.screenshot({path:S+'shots/cptapay_dlg_'+W+'.png'});
await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(500);
const c1=await p.evaluate(()=>{const d=getUserData();return {pay:d.accounting.payouts.map(r=>({date:r.date,firm:r.propfirm,acc:r.account,amount:r.amount,com:r.comment})),exp:d.accounting.expenses[0],
  ret:d.accounts['ACC-01-F'].funded.retraits,solde:payoutsTotal(d.accounts['ACC-01-F'].funded),split:d.accounts['ACC-01-F'].split}});
ok(c1.pay.length===1&&c1.pay[0].amount===1000&&c1.pay[0].acc==='Apex 50K'&&c1.pay[0].firm==='Apex Trader Funding'&&c1.pay[0].date===await p.evaluate(()=>todayISO()),'payout en comptabilité, ta part : '+JSON.stringify(c1.pay));
ok(c1.ret[0].cpta&&c1.ret[0].part===true&&c1.solde===1000,'ta part sort du solde du compte, lien gardé');
ok(c1.exp.paidOut===true&&c1.exp.validated===true,'la ligne d\'achat du compte passe en « payout »');
ok(sp.d0===90?c1.split===undefined:c1.split===90,'split saisi retenu pour la suite si différent de la firme ('+c1.split+')');
await p.evaluate(()=>{const e=document.getElementById('acc-retraits')||document.querySelector('.po-liste');if(e)e.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/cptapay_fiche_'+W+'.png'});
ok(await p.evaluate(()=>/ta part · 90 %/.test((document.querySelector('.po-l')||{}).textContent||'')),'la fiche dit que c\'est ta part');
// Payout d'une séance
const inp='#modal-days input[onchange*="payout"]';
await p.evaluate(()=>{jourPlis[jourCle+':0']=true;renderDays()});await p.waitForTimeout(300);
await p.fill(inp,'500');await p.locator(inp).dispatchEvent('change');await p.waitForTimeout(400);
const c2=await p.evaluate(()=>{const d=getUserData();const j=d.accounts['ACC-01-F'].funded.days[0];return {n:d.accounting.payouts.length,row:d.accounting.payouts.find(r=>r.id===j.payoutCpta),split:j.payoutSplit,iso:j.date}});
ok(c2.n===2&&c2.row&&c2.row.amount===500&&c2.row.pu===1&&c2.row.brut===Math.round(500*10000/c2.split)/100&&c2.row.date===c2.iso,'payout de séance en comptabilité : '+JSON.stringify(c2));
await p.fill(inp,'800');await p.locator(inp).dispatchEvent('change');await p.waitForTimeout(400);
const c3=await p.evaluate(()=>{const d=getUserData();return d.accounting.payouts.map(r=>r.amount)});
ok(c3.length===2&&c3.includes(800),'modifier le montant met la ligne à jour : '+c3);
await p.fill(inp,'');await p.locator(inp).dispatchEvent('change');await p.waitForTimeout(400);
ok(await p.evaluate(()=>getUserData().accounting.payouts.length)===1,'vider le payout de la séance l\'enlève de la comptabilité');
// Retirer le payout du compte
await p.evaluate(()=>{retirerPayout(0)});await p.waitForSelector('.cpf-dlg [data-ok]');await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(400);
ok(await p.evaluate(()=>getUserData().accounting.payouts.length)===0,'retirer le payout l\'enlève aussi de la comptabilité');
// Lingot et stats : la comptabilité voit le payout
await p.evaluate(()=>{signalerPayout('ACC-02-F')});await p.waitForSelector('.cpf-dlg [data-k="montant"]');
ok(await p.inputValue('.cpf-dlg [data-k="split"]')==='100','firme inconnue : 100 % par défaut');
await p.fill('.cpf-dlg [data-k="montant"]','1200');await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(400);
await p.evaluate(()=>{closeAccountPage();switchView('compta-mensuel')});await p.waitForTimeout(800);
const vue=await p.evaluate(()=>document.body.innerText.includes('Inconnue 50K'));
ok(vue,'la ligne apparaît dans la comptabilité');
await p.screenshot({path:S+'shots/cptapay_compta_'+W+'.png'});
ok(natives===0,'aucune fenêtre native ('+natives+')');
console.log(errs.length?errs:'NO ERRORS');
await fin();
