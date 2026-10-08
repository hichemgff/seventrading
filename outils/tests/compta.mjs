// La comptabilité refaite : bilan, tuiles, prop firms, journal (onglets, filtre, recherche, ajout, CSV), mois par mois.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8431,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>switchView('compta-global'));await p.waitForTimeout(1500);
const g=await p.evaluate(()=>{
  const a=getUserData().accounting;
  const pay=a.payouts.reduce((s,r)=>s+(+r.amount||0),0), dep=a.expenses.reduce((s,r)=>s+(+r.price||0),0);
  return {net:document.querySelector('#cp-g .cp-net').textContent,attendu:Math.round(pay-dep),
    firmes:document.querySelectorAll('#cp-g .cp-f').length,lignes:document.querySelectorAll('#tbl-expenses tbody tr[data-id]').length,
    total:a.expenses.length,mois:document.querySelectorAll('#tbl-expenses tr.cp-ml').length,
    premier:document.querySelector('#tbl-expenses tbody tr[data-id] input[type=date]').value,
    max:a.expenses.map(r=>r.date).sort().pop(),graphe:!!document.querySelector('#g-chart svg')};
});
ok(g.net.replace(/[^0-9]/g,'')===String(Math.abs(g.attendu)),'bilan net '+g.net+' = '+g.attendu);
ok(g.firmes>0,'cartes de prop firm : '+g.firmes);
ok(g.lignes===Math.min(25,g.total)&&g.mois>0,'journal : '+g.lignes+' lignes sur '+g.total+', '+g.mois+' mois');
ok(g.premier===g.max,'le journal commence par la plus récente ('+g.premier+')');
ok(g.graphe,'graphique des flux');
await p.screenshot({path:S+'shots/compta_g_'+W+'.png',fullPage:true});
// Filtre par firme
const f=await p.evaluate(()=>{
  document.querySelector('#cp-g .cp-f').click();
  const k=CP.g.firme;
  const vus=[...document.querySelectorAll('#tbl-expenses tbody tr[data-id]')].map(tr=>firmKey(tr.querySelector('td:nth-child(2) input').value));
  return {k,tous:vus.length>0&&vus.every(x=>x===k),puce:!!document.querySelector('#cp-j-g .cp-puce'),on:document.querySelectorAll('#cp-g .cp-f.on').length};
});
ok(f.tous&&f.puce&&f.on===1,'un clic sur une firme filtre le journal ('+f.k+')');
await p.evaluate(()=>cpFirme('g',''));
// Recherche
await p.fill('#cp-j-g .cp-q input','APE-1');await p.waitForTimeout(400);
const q=await p.evaluate(()=>[...document.querySelectorAll('#tbl-expenses tbody tr[data-id]')].map(tr=>tr.querySelector('td:nth-child(3) input').value));
ok(q.length>0&&q.every(v=>v.includes('APE-1')),'recherche : '+q.length+' lignes');
const foc=await p.evaluate(()=>document.activeElement&&document.activeElement.closest('.cp-q')!=null);
ok(foc,'la recherche garde le focus');
await p.fill('#cp-j-g .cp-q input','');await p.waitForTimeout(300);
// Onglet payouts + afficher plus
await p.evaluate(()=>cpOnglet('g','pay'));
const pp=await p.evaluate(()=>({n:document.querySelectorAll('#tbl-payouts tbody tr[data-id]').length,t:getUserData().accounting.payouts.length,frais:document.querySelectorAll('#tbl-payouts th').length}));
ok(pp.n===Math.min(25,pp.t)&&pp.frais===8,'onglet payouts (colonne Profit split comprise) : '+pp.n+' / '+pp.t);
await p.evaluate(()=>cpPlus('g',0));
ok(await p.evaluate(()=>document.querySelectorAll('#tbl-payouts tbody tr[data-id]').length)===pp.t,'tout afficher');
// Ajout d'une dépense : en tête, focus
const n0=await p.evaluate(()=>getUserData().accounting.expenses.length);
await p.evaluate(()=>cpOnglet('g','dep'));await p.click('#cp-j-g [data-slot=ajout]');await p.waitForTimeout(500);
const aj=await p.evaluate(()=>{const tr=document.querySelector('#tbl-expenses tbody tr[data-id]');return {n:getUserData().accounting.expenses.length,ong:CP.g.ong,neuf:tr&&tr.classList.contains('cp-neuf'),focus:document.activeElement&&tr&&tr.contains(document.activeElement)}});
ok(aj.n===n0+1&&aj.ong==='dep'&&aj.neuf&&aj.focus,'+ Ligne : ligne en tête, prête à saisir');
// Période
await p.evaluate(()=>cpPeriode('2025'));
const per=await p.evaluate(()=>[...document.querySelectorAll('#tbl-expenses tbody tr[data-id] input[type=date]')].every(i=>i.value.startsWith('2025')));
ok(per,'période 2025 : seulement 2025');
await p.evaluate(()=>cpPeriode('tout'));
// CSV
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>cpCsv('g'))]);
ok(/minotor-depenses-tout\.csv/.test(dl.suggestedFilename()),'export CSV : '+dl.suggestedFilename());
// Mois par mois
await p.evaluate(()=>{selectMonth('2026-05');switchView('compta-mensuel')});await p.waitForTimeout(1200);
const m=await p.evaluate(()=>({titre:document.querySelector('#cp-m .cp-titre').textContent,rail:document.querySelectorAll('#cp-m .cp-mo').length,on:document.querySelector('#cp-m .cp-mo.on .cp-mo-l').textContent,
  graphe:!!document.querySelector('#m-chart svg'),lignes:document.querySelectorAll('#tbl-m-expenses tbody tr[data-id]').length}));
ok(m.titre==='Mai 2026'&&m.rail>3&&m.on==='mai'&&m.graphe,'mois : '+JSON.stringify(m));
await p.screenshot({path:S+'shots/compta_m_'+W+'.png',fullPage:true});
await p.evaluate(()=>cpMois(-1));
ok(await p.evaluate(()=>currentMonth)==='2026-04','mois précédent');
const larg=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
ok(larg,'rien ne déborde en largeur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
