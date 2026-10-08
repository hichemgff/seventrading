// Comptes linkés : un CSV importé depuis la page du groupe va dans tous ses comptes ;
// depuis la fiche d'un compte (ou une de ses séances), dans celui-là seul.
//   node lienfiche.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
import fs from 'fs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8438,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.accept()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const ent='symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration';
fs.writeFileSync(S+'shots/lkf_g.csv',[ent,'MNQZ6,-2,0,0.25,401,402,1,21000.00,21005.00,$10.00,09/16/2026 15:31:00,09/16/2026 15:33:00,2min'].join('\n'));
fs.writeFileSync(S+'shots/lkf_a.csv',[ent,'MNQZ6,-2,0,0.25,201,202,2,21000.25,21010.25,$40.00,09/15/2026 15:31:02,09/15/2026 15:35:10,4min'].join('\n'));
fs.writeFileSync(S+'shots/lkf_b.csv',[ent,'MNQZ6,-2,0,0.25,301,302,1,21100.00,21090.00,$(20.00),09/15/2026 16:01:00,09/15/2026 16:05:00,4min',
  'MNQZ6,-2,0,0.25,303,304,1,21100.00,21110.00,$20.00,09/15/2026 16:11:00,09/15/2026 16:15:00,4min'].join('\n'));
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const mk=(firm,disp)=>({propFirm:firm,size:50000,phase:'challenge',state:'active',displayName:disp,createdAt:'2026-09-10T09:00:00Z',challenge:{target:3000,days:[]},funded:{target:250,days:[]}});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{'A':mk('Apex','Apex 50K'),'B':mk('Topstep','Topstep 50K'),'C':mk('Lucid','Lucid 50K')},
    liens:[{id:'g1',nom:'Mon groupe',comptes:['A','B','C']}]}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');lkOuvrir('g1');
});
await p.waitForTimeout(700);
const nb=()=>p.evaluate(()=>['A','B','C'].map(n=>((getUserData().accounts[n].challenge.tv||{}).trades||[]).length).join(','));
// 1. Depuis la page du groupe : les trois comptes
await p.setInputFiles('#lk-file',S+'shots/lkf_g.csv');
await p.waitForSelector('#tv-imp-overlay.active');
ok(/dans les 3 comptes/.test(await p.textContent('#tv-imp-ok')),'page du groupe : '+await p.textContent('#tv-imp-ok'));
await p.click('#tv-imp-ok');await p.waitForTimeout(700);
ok(await nb()==='1,1,1','CSV du groupe dans les 3 comptes : '+await nb());
// 2. Depuis la fiche d'Apex : Apex seul
await p.evaluate(()=>{switchView('dashboard');openAccountPage('A')});await p.waitForTimeout(600);
await p.setInputFiles('#tv-file',S+'shots/lkf_a.csv');
await p.waitForSelector('#tv-imp-overlay.active');
const ap=await p.evaluate(()=>({ok:document.getElementById('tv-imp-ok').textContent,sous:document.getElementById('tv-imp-sous').textContent}));
ok(!/comptes/.test(ap.ok)&&/seulement dans Apex 50K/.test(ap.sous)&&!/importé aussi/.test(ap.sous),'aperçu depuis la fiche : '+ap.sous);
await p.click('#tv-imp-ok');await p.waitForTimeout(700);
ok(await nb()==='2,1,1','seul Apex reçoit son CSV : '+await nb());
// 3. Depuis la fiche de Topstep : Topstep seul
await p.evaluate(()=>{closeAccountPage();openAccountPage('B')});await p.waitForTimeout(600);
await p.setInputFiles('#tv-file',S+'shots/lkf_b.csv');
await p.waitForSelector('#tv-imp-overlay.active');
await p.click('#tv-imp-ok');await p.waitForTimeout(700);
ok(await nb()==='2,3,1','seul Topstep reçoit le sien : '+await nb());
const jours=await p.evaluate(()=>['A','B','C'].map(n=>getUserData().accounts[n].challenge.days.filter(d=>d.date).map(d=>d.date.slice(5)).sort().join(' ')).join(' | '));
ok(jours==='09-15 09-16 | 09-15 09-16 | 09-16','séances de chacun : '+jours);
// 4. Les deux relevés du 15 n'ont pas déteint l'un sur l'autre
const pl=await p.evaluate(()=>['A','B'].map(n=>{const d=getUserData().accounts[n].challenge.days.find(x=>String(x.date).slice(0,10)==='2026-09-15');return Math.round(d.pl)}));
ok(pl[0]>30&&pl[1]<5,'P&L du 15 propre à chaque compte : '+pl.join(' / '));
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs:'NO ERRORS');
await fin();
