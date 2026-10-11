// En production, les fonctions à l'essai restent éteintes : payouts et Live seulement.
import {ouvrir,S} from './base.mjs';
const {p,errs,fin}=await ouvrir(8375,1440,900,false);
let natives=0;p.on('dialog',d=>{natives++;d.accept()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  ESSAI_DD=false;
  window.saveUserData=async d=>{userDataCache=d};
  const j=(pl,x)=>Object.assign(emptyDay(),{date:todayISO(),pl,status:'validated',validated:true},x||{});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{
    'ACC-01-C':{propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Chal',drawdown:2000,ddType:'trailing',challenge:{target:3000,days:[j(500)]},funded:{target:250,days:[]}},
    'ACC-02-F':{propFirm:'Tradeify',size:50000,phase:'funded',state:'active',displayName:'Fin',buffer:1000,challenge:{target:3000,days:[]},funded:{target:250,phaseTotal:2600,days:[j(1800,{payout:300})]}}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');
});
await p.waitForTimeout(500);
ok(await p.evaluate(()=>{const c=[...document.querySelectorAll('.account-card')];return c.length>0&&!c.some(e=>/Drawdown/.test(e.innerText))&&!document.querySelector('.account-card .cpt-an .ddv')}),'carte challenge : pas de drawdown');
await p.evaluate(()=>openAccountPage('ACC-01-C'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.getElementById('acc-dd').innerHTML===''&&!document.querySelector('#modal-days input[onchange*="ddReste"]')),'fiche challenge : ni panneau ni champ drawdown');
await p.evaluate(()=>{closeAccountPage();markChallengePassed('ACC-01-C')});
await p.waitForSelector('.cpf-dlg [data-ok]');
ok(!(await p.evaluate(()=>document.getElementById('val-overlay').classList.contains('active'))),'validation : simple confirmation, sans le choix Financé / Live');
await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(400);
ok(await p.evaluate(()=>{const d=getUserData();const f=Object.values(d.accounts).find(a=>a.sourceChallengeName==='ACC-01-C');return f&&!f.live&&d.accounts['ACC-01-C'].state==='passed'}),'compte financé créé');
await p.evaluate(()=>openPhase('funded'));await p.waitForTimeout(2500);
const c=await p.evaluate(()=>{const e=document.querySelector('.account-card[data-name="ACC-02-F"]');return e.querySelector('.cpt-solde b').textContent+'|'+(e.querySelector('.cpt-ln')||{}).textContent});
ok(/^\$51,500\|(✓ Payout n°\d dispo|Buffer ✓ · payout n°\d)Retirable \$500/.test(c),'carte financée : cycle buffer → payout : '+c);
await p.evaluate(()=>openAccountPage('ACC-02-F'));await p.waitForTimeout(400);
ok(await p.evaluate(()=>/Retraits/.test(document.getElementById('acc-dd').textContent)&&!!document.querySelector('#modal-days input[onchange*="payout"]')),'fiche financée : panneau Retraits et champ payout');
// Un payout signalé sur le compte directement
await p.evaluate(()=>{closeAccountPage();openPhase('funded')});await p.waitForTimeout(1600);
await p.click('.account-card[data-name="ACC-02-F"] .payout-btn');
await p.waitForSelector('.cpf-dlg input[data-k="montant"]');
await p.fill('.cpf-dlg input[data-k="montant"]','200');
await p.screenshot({path:S+'shots/essai_payout_dlg.png'});
await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(1600);
const c2=await p.evaluate(()=>{const e=document.querySelector('.account-card[data-name="ACC-02-F"]');return e.querySelector('.cpt-solde b').textContent+'|'+(e.querySelector('.cpt-ln')||{}).textContent+'|'+payoutsTotal(getUserData().accounts['ACC-02-F'].funded)});
ok(/^\$51,300\|(✓ Payout n°\d dispo|Buffer ✓ · payout n°\d)Retirable \$300\|500$/.test(c2),'payout du compte : solde et retirable : '+c2);
await p.evaluate(()=>openAccountPage('ACC-02-F'));await p.waitForTimeout(500);
const lst=await p.evaluate(()=>[...document.querySelectorAll('#acc-dd .po-l')].map(l=>l.innerText.replace(/\s+/g,' ')));
ok(lst.length===2&&lst.some(t=>/Sur le compte/.test(t))&&lst.some(t=>/Séance 1/.test(t)),'liste des payouts : '+lst.join(' / '));
await p.evaluate(()=>{const e=document.getElementById('acc-dd');e.scrollIntoView({block:'start'});window.scrollBy(0,-100)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/essai_retraits.png'});
await p.click('#acc-dd .po-x');await p.waitForSelector('.cpf-dlg [data-ok]');await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>payoutsTotal(getUserData().accounts['ACC-02-F'].funded)===300),'payout du compte retiré');
await p.evaluate(()=>{closeAccountPage();addAccount()});
await p.click('#wiz-type .acc-seg-b[data-t="live"]');await p.click('#size-picker-choices .onb-choice[data-val="50000"]');
for(let s=0;s<3;s++)await p.click('#size-picker-confirm');
ok(await p.evaluate(()=>getComputedStyle(document.getElementById('wiz-ddt')).display==='none'),'assistant : pas de choix EOD / trailing');
await p.click('#size-picker-confirm');await p.waitForTimeout(400);
ok(await p.evaluate(()=>phaseVue()==='live'&&document.querySelectorAll('.account-card').length===1&&!!document.querySelector('.nav-item.active[data-phase="live"]')),'compte Live créé, section Live');
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(await p.evaluate(()=>{ESSAI_DD=false;return sgBlocHTML(0,todayISO(),[{sym:'MNQZ6'}]).indexOf('sg-zone')>0}),'graphique de la séance actif en production');
console.log(errs.length?errs:'NO ERRORS');
await fin();
