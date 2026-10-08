// Le CSV Tradovate déposé n'importe où sur la fiche, et les messages dans la
// fenêtre de la maison (jdAlerte) au lieu des boîtes du navigateur.
//   node csvdepot.mjs [1440 900]
import fs from 'fs';
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8419,W,H,false);
const dlg=[];p.on('dialog',d=>{dlg.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
const tete='symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration';
const unJour=[tete,'MNQZ6,-2,0,0.25,901,902,2,21000.25,21010.25,$40.00,10/07/2026 15:31:02,10/07/2026 15:35:10,4min'].join('\n');
const deuxJours=[tete,'MNQZ6,-2,0,0.25,911,912,1,21000.25,21010.25,$20.00,10/05/2026 15:31:02,10/05/2026 15:35:10,4min',
  'MNQZ6,-2,0,0.25,913,914,1,21000.25,21012.25,$24.00,10/06/2026 15:31:02,10/06/2026 15:35:10,4min'].join('\n');
await p.evaluate(()=>{const A=getUserData().accounts;const k=Object.keys(A).find(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active');openPhase('challenge');openAccountPage(k)});
await p.waitForTimeout(800);
async function deposer(sel,fichiers){
  return p.evaluate(async([sel,fichiers])=>{
    const el=document.querySelector(sel);if(!el)return {r:'absent'};
    el.scrollIntoView({block:'center'});
    const dt=new DataTransfer();fichiers.forEach(([n,c,t])=>dt.items.add(new File([c],n,{type:t})));
    let ev;for(const t of ['dragenter','dragover','drop']){ev=new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:dt});el.dispatchEvent(ev)}
    await new Promise(r=>setTimeout(r,700));
    const ov=document.getElementById('tv-imp-overlay');const o=ov.classList.contains('active');
    const r={apercu:o,jour:typeof tvImp!=='undefined'&&tvImp?tvImp.jour:null,leg:(document.getElementById('tv-imp-leg')||{}).textContent||'',empeche:ev.defaultPrevented,
      jda:[...document.querySelectorAll('.jda-ov')].map(x=>x.querySelector('.jda-t').textContent+' | '+x.querySelector('.jda-x').textContent)};
    if(o&&typeof tvImportClose==='function')tvImportClose();
    return r;
  },[sel,fichiers]);
}
// une séance sans date : le relevé la remplit ; une séance datée d'un autre jour garde sa date
const vide=await p.evaluate(()=>{const d=getUserData().accounts[currentAccount][currentPhase].days;d.push({date:'',pl:0,ajoutee:true});renderDays();return d.length-1});
await p.waitForTimeout(300);
let r=await deposer('#dc-'+vide+' .shot-zone',[['Performance.csv',unJour,'text/csv']]);
ok(r.apercu&&r.jour===vide&&!dlg.length,'CSV déposé sur la capture d’une séance sans date → import dans cette séance (S'+(r.jour+1)+')');
r=await deposer('#dc-0 .shot-zone',[['Performance.csv',unJour,'text/csv']]);
ok(r.apercu&&r.jour==null,'sur une séance datée d’un autre jour → chaque séance à sa date (la séance garde la sienne)');
r=await deposer('.day-card',[['Performance.csv',unJour,'']]);
ok(r.apercu&&r.jour==null,'CSV sans type déposé sur une carte de séance → aperçu de l’import');
r=await deposer('.shot-zone',[['Performance.csv',deuxJours,'text/csv']]);
ok(r.apercu&&r.jour==null&&/couvre 2 séances/.test(r.leg),'deux séances posées sur une séance → chacune à sa date, dit dans l’aperçu');
// un fichier qui n'est pas un export Performance, avec un bon : le bon passe, la fenêtre maison explique
r=await deposer('#tv-sec',[['Orders.csv','a,b\n1,2','text/csv'],['Performance.csv',unJour,'text/csv']]);
ok(r.apercu&&r.jda.length===1&&/Un fichier mis de côté/.test(r.jda[0])&&/Orders\.csv/.test(r.jda[0]),'fichier illisible : fenêtre maison « '+(r.jda[0]||'').slice(0,60)+'… », le bon fichier passe');
await p.keyboard.press('Enter');await p.waitForTimeout(300);
r=await deposer('#tv-sec',[['Performance (29).csv','undefined','text/csv']]);
ok(!r.apercu&&r.jda.length===1&&/^Ce fichier est vide/.test(r.jda[0])&&/cramé/.test(r.jda[0]),'export vide de Tradovate : « '+(r.jda[0]||'').slice(0,60)+'… »');
await p.screenshot({path:S+'shots/csvdepot_vide_'+W+'.png'});
await p.screenshot({path:S+'shots/csvdepot_'+W+'.png'});
const st=await p.evaluate(()=>{const m=document.querySelector('.jda');const b=m.getBoundingClientRect();return {w:Math.round(b.width),bg:getComputedStyle(m).backgroundColor,focus:document.activeElement.className}});
ok(st.focus==='jda-ok','le bouton « Compris » a le focus ('+st.w+' px)');
await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('.jda-ov')),'Entrée ferme la fenêtre');
// alert() d'autrefois : file d'attente, ton lu dans le message
await p.evaluate(()=>{alert('✓ 3 séances réécrites au barème Apex.');alert('⚠ Impossible de retirer la séance 2\n\nElle contient déjà des données saisies.')});
await p.waitForTimeout(250);
const a1=await p.evaluate(()=>[...document.querySelectorAll('.jda-ov')].map(x=>x.className+' | '+x.querySelector('.jda-t').textContent));
ok(a1.length===1&&/ok/.test(a1[0])&&/C’est fait/.test(a1[0]),'alert() → fenêtre maison, une à la fois : '+a1[0]);
await p.click('.jda-ok');await p.waitForTimeout(400);
const a2=await p.evaluate(()=>[...document.querySelectorAll('.jda-ov')].map(x=>x.className+' | '+x.querySelector('.jda-t').textContent));
ok(a2.length===1&&/err/.test(a2[0])&&/Impossible de retirer la séance 2/.test(a2[0]),'la suivante attend son tour, premier paragraphe en titre : '+a2[0]);
await p.screenshot({path:S+'shots/csvdepot_err_'+W+'.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('.jda-ov')),'Échap ferme');
// ailleurs, un fichier lâché n'ouvre pas le navigateur dessus
await p.evaluate(()=>closeAccountPage());await p.waitForTimeout(400);
r=await deposer('#view-dashboard',[['Performance.csv',unJour,'text/csv']]);
ok(r.empeche&&!r.apercu,'tableau de bord : le dépôt est retenu (pas de navigation), rien n’est importé');
ok(!dlg.length,'aucune fenêtre native ('+dlg.length+')');
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
