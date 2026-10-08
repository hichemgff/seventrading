// Comptes linkés : effacer les CSV pour tout le groupe — le relevé d'une séance (journal du
// groupe), ou tous les carnets — fenêtres maison, notes gardées.
//   node lkvider.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
import fs from 'fs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8439,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.accept()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const ent='symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration';
fs.writeFileSync(S+'shots/lkv_g.csv',[ent,
  'MNQZ6,-2,0,0.25,401,402,1,21000.00,21005.00,$10.00,10/07/2026 15:31:00,10/07/2026 15:33:00,2min',
  'MNQZ6,-2,0,0.25,403,404,1,21000.00,21010.00,$20.00,10/07/2026 15:41:00,10/07/2026 15:43:00,2min',
  'MNQZ6,-2,0,0.25,405,406,1,21000.00,21015.00,$30.00,10/08/2026 15:31:00,10/08/2026 15:33:00,2min'].join('\n'));
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const mk=(firm,disp)=>({propFirm:firm,size:50000,phase:'challenge',state:'active',displayName:disp,createdAt:'2026-09-10T09:00:00Z',challenge:{target:3000,days:[]},funded:{target:250,days:[]}});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{'A':mk('TradeDay','Tradeday 06'),'B':mk('TradeDay','Tradeday 07'),'C':mk('TradeDay','Tradeday 08'),'D':mk('Apex','Apex seul')},
    liens:[{id:'g1',nom:'Tradeday × 3',comptes:['A','B','C']}]}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');lkOuvrir('g1');
});
await p.waitForTimeout(700);
await p.setInputFiles('#lk-file',S+'shots/lkv_g.csv');
await p.waitForSelector('#tv-imp-overlay.active');await p.click('#tv-imp-ok');await p.waitForTimeout(800);
// Une note sur la séance du 8 et un CSV propre à un compte hors groupe
await p.evaluate(()=>{const d=getUserData();d.accounts.D.challenge.tv={trades:[{id:'x',sym:'MNQZ6',qty:1,sens:'L',ent:1,sor:2,brut:2,date:'2026-10-08',t0:'15:00:00',t1:'15:01:00',sec:60}]};lkNote('2026-10-08','Journée moyenne');lkScore('2026-10-08',5)});
await p.waitForTimeout(500);
const etat=()=>p.evaluate(()=>{const d=getUserData();return ['A','B','C','D'].map(n=>{const pd=d.accounts[n].challenge;
  const j=(pd.days||[]).find(x=>String(x.date).slice(0,10)==='2026-10-08')||{};
  return n+':'+((pd.tv||{}).trades||[]).length+'/'+(Number(j.pl)||0)+'/'+(j.notes?'note':'-')}).join(' ')});
const e0=await etat();
ok(/A:3\/[1-9]/.test(e0)&&/C:3/.test(e0)&&/D:1/.test(e0),'groupe importé : '+e0);
const bts=await p.evaluate(()=>[...document.querySelectorAll('#lk-host .lk-j-x')].length);
ok(bts===2&&await p.locator('#lk-host .lk-vider').count()===1,'un « Effacer le CSV » par séance ('+bts+') et « Vider les carnets du groupe »');
await p.screenshot({path:S+'shots/lkvider_'+W+'.png',fullPage:true});
// 1. Effacer le CSV du 8 octobre dans tout le groupe
await p.locator('#lk-host .lk-j .lk-j-x').first().click();await p.waitForTimeout(400);
const txt=await p.evaluate(()=>document.body.innerText.match(/Effacer le CSV du[^\n]*/)?.[0]||'');
ok(/tout le groupe/.test(txt),'fenêtre maison : '+txt);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Effacer le CSV'&&b.offsetParent&&!b.classList.contains('lk-j-x'));b&&b.click()});
await p.waitForTimeout(700);
const e1=await etat();
ok(/A:2\/0\/note/.test(e1)&&/B:2\/0\/note/.test(e1)&&/C:2\/0\/note/.test(e1)&&/D:1/.test(e1),'séance du 8 effacée dans les 3 comptes, notes gardées, compte hors groupe intact : '+e1);
ok(await p.evaluate(()=>document.querySelectorAll('#lk-host .lk-j-x').length)===1,'la séance du 8 n\'a plus de CSV à effacer');
// 2. Vider les carnets du groupe
await p.click('#lk-host .lk-vider');await p.waitForTimeout(400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Vider les carnets'&&b.offsetParent);b&&b.click()});
await p.waitForTimeout(700);
const e2=await p.evaluate(()=>['A','B','C','D'].map(n=>((getUserData().accounts[n].challenge.tv||{}).trades||[]).length).join(','));
ok(e2==='0,0,0,1','carnets du groupe vidés, compte hors groupe intact : '+e2);
ok(await p.locator('#lk-host .lk-vider').count()===0&&await p.locator('#lk-host .lk-j-x').count()===0,'plus rien à effacer');
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs.slice(0,5):'NO ERRORS');
await fin();
