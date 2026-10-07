import fs from 'fs';
// Le CSV Tradovate importé sur une séance ajoutée à la main (« + Séance ») :
// la séance vide reste, le bouton « CSV de la séance » la remplit.
//   node csvjour.mjs
import {ouvrir,empireGros,S} from './base.mjs';
const {p,errs,fin}=await ouvrir(8417,1440,900,false);
const dlg=[];p.on('dialog',d=>{dlg.push(d.message());d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
const csv=['symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration',
 'MNQZ6,-2,0,0.25,901,902,2,21000.25,21010.25,$40.00,10/07/2026 15:31:02,10/07/2026 15:35:10,4min',
 'MNQZ6,-2,0,0.25,904,903,2,21020.00,21030.00,$(40.00),10/07/2026 15:50:00,10/07/2026 15:42:00,8min'].join('\n');
fs.writeFileSync(S+'shots/jour_test.csv',csv);
const nom=await p.evaluate(()=>{const A=getUserData().accounts;const k=Object.keys(A).find(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active');openPhase('challenge');openAccountPage(k);return k});
await p.waitForTimeout(700);
const avant=await p.evaluate(n=>getUserData().accounts[n].challenge.days.length,nom);
await p.click('.fc-add-day');await p.waitForTimeout(600);
const apres=await p.evaluate(n=>getUserData().accounts[n].challenge.days.length,nom);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
ok(apres===avant+1,'« + Séance » : la séance vide reste dans les données ('+avant+' → '+apres+')');
// la nouvelle séance : la dernière carte
const last=p.locator('.day-card').last();
await last.scrollIntoViewIfNeeded();
// déplier si besoin
const btn=last.locator('.day-csv');
if(!await btn.isVisible()){await last.locator('.dc-sum').click();await p.waitForTimeout(500)}
const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:4000}).catch(e=>null),btn.click({timeout:4000}).catch(e=>console.log('clic',e.message.slice(0,120)))]);
if(fc){await fc.setFiles(S+'shots/jour_test.csv');await p.waitForTimeout(800)}
ok(await p.evaluate(()=>document.getElementById('tv-imp-overlay').classList.contains('active')),'aperçu de l\'import ouvert');
if(await p.evaluate(()=>document.getElementById('tv-imp-overlay').classList.contains('active'))){await p.click('#tv-imp-ok');await p.waitForTimeout(700);
 const x=await p.evaluate(n=>{const d=getUserData().accounts[n].challenge.days;return d[d.length-1]},nom);ok(x.date==='2026-10-07'&&x.pl!==0,'la nouvelle séance prend la date et le net du relevé ('+x.date+', '+x.pl+' $)')}
ok(!errs.length&&!dlg.length,'aucune erreur ni fenêtre native '+(errs.concat(dlg).join(' ; ')));
await fin();
