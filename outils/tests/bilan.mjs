// Le bilan pour le comptable : fenêtre, périodes, sections, conversion €, PDF (impression) et CSV.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8439,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>switchView('compta-global'));await p.waitForTimeout(900);
await p.click('#cp-g .cp-tete button:has-text("Bilan")');await p.waitForSelector('#cpb.on .cpb-doc');await p.waitForTimeout(500);
const a=await p.evaluate(()=>{const D=cpbDonnees();return {per:CPB.per,lib:D.B.lib,exp:D.exp.length,pay:D.pay.length,lignesDep:document.querySelectorAll('#cpb .cpb-s .det')[0]?.querySelectorAll('tbody tr').length,
  net:document.querySelector('#cpb .cpb-k.net b').textContent,eur:document.querySelector('#cpb .cpb-k.net em').textContent,att:D.S.net}});
ok(a.lignesDep===a.exp&&a.exp>0,'bilan '+a.lib+' : '+a.exp+' dépenses, '+a.pay+' payouts');
const netN=+a.net.replace(/[^\d,−-]/g,'').replace(',','.').replace('−','-');
ok(Math.abs(netN-a.att)<0.01,'résultat net '+a.net+' · '+a.eur);
ok(Math.abs(+a.eur.replace(/[^\d,−-]/g,'').replace(',','.').replace('−','-')-a.att/1.13345)<0.02,'conversion en € au taux par défaut');
await p.screenshot({path:S+'shots/bilan_'+W+'.png'});
// Toutes périodes, puis une section retirée
await p.evaluate(()=>cpbChamp('per','tout'));
const t=await p.evaluate(()=>({n:document.querySelectorAll('#cpb .det')[0].querySelectorAll('tbody tr').length,tot:acctData().expenses.length}));
ok(t.n===t.tot,'toutes périodes : '+t.n+' dépenses');
await p.evaluate(()=>cpbSection('docs'));
ok(await p.evaluate(()=>!/Justificatifs/.test(document.querySelector('#cpb .cpb-doc').textContent)),'section retirée');
await p.evaluate(()=>cpbSection('docs'));
// Le PDF (impression)
await p.evaluate(()=>{const d=document.createElement('div');d.id='cpb-print';d.innerHTML=cpbDocHTML();document.body.appendChild(d);document.documentElement.classList.add('cpb-imprime')});
await p.emulateMedia({media:'print'});
await p.pdf({path:S+'shots/bilan.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
const vis=await p.evaluate(()=>[...document.body.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.id||e.className));
ok(vis.length===1&&vis[0]==='cpb-print','impression : seul le bilan est imprimé');
await p.emulateMedia({media:'screen'});
await p.evaluate(()=>{document.documentElement.classList.remove('cpb-imprime');document.getElementById('cpb-print').remove()});
// CSV
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>cpbCsv())]);
ok(/bilan-minotor-tout\.csv/.test(dl.suggestedFilename()),'CSV : '+dl.suggestedFilename());
await p.keyboard.press('Escape');
ok(await p.evaluate(()=>!document.getElementById('cpb').classList.contains('on')),'Échap ferme');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
