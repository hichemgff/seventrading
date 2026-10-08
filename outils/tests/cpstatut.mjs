// Statut des lignes d'achat : plus de cases à cocher, pastille lue sur le compte (payouts ×N) ou choisie à la main, relier un ancien achat à un compte suivi.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8437,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>{switchView('compta-global');cpOnglet('g','dep');cpPlus('g',0)});await p.waitForTimeout(1000);
const a=await p.evaluate(()=>({cases:document.querySelectorAll('#cp-g input[type=checkbox]').length,th:[...document.querySelectorAll('#tbl-expenses th')].map(t=>t.textContent).join('|'),
  lies:document.querySelectorAll('#tbl-expenses .cp-stp.lie').length,vides:document.querySelectorAll('#tbl-expenses .cp-stp.vide').length}));
ok(a.cases===0&&/Statut/.test(a.th)&&!/Validé/.test(a.th),'plus de cases à cocher, colonne Statut : '+a.th);
ok(a.lies>0,'statuts lus sur les comptes : '+a.lies+' · à préciser : '+a.vides);
// Plusieurs payouts sur un même compte → « Payé ×3 »
const x=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts;
  const e=d.accounting.expenses.find(e=>{const n=Object.keys(A).find(k=>nomCompte(A[k]).toLowerCase()===String(e.account||'').toLowerCase()||k.toLowerCase()===String(e.account||'').toLowerCase());return n&&A[n].phase!=='funded'&&Object.keys(A).some(k=>A[k].sourceChallengeName===n)});
  const n=Object.keys(A).find(k=>nomCompte(A[k]).toLowerCase()===String(e.account).toLowerCase()||k.toLowerCase()===String(e.account).toLowerCase());
  const f=A[Object.keys(A).find(k=>A[k].sourceChallengeName===n)];
  f.funded.retraits=(f.funded.retraits||[]).concat([{date:'2026-09-01',montant:500},{date:'2026-09-15',montant:700},{date:'2026-09-29',montant:800}]);
  renderGlobal();cpPlus('g',0);
  const b=document.querySelector('#tbl-expenses tr[data-id="'+e.id+'"] .cp-stp');
  return {cls:b&&b.className,txt:b&&b.textContent,tip:b&&b.dataset.tip,n:payoutsListe(f.funded).length};
});
ok(/paye lie/.test(x.cls)&&new RegExp('×'+x.n).test(x.txt)&&/payouts pour/.test(x.tip),'plusieurs payouts sur un compte : '+x.txt+' — '+x.tip);
// Statut choisi à la main
const id=await p.evaluate(()=>{const b=document.querySelector('#tbl-expenses .cp-stp.vide');b.scrollIntoView({block:'center'});return b.closest('tr').dataset.id});
await p.click(`#tbl-expenses tr[data-id="${id}"] .cp-stp`);await p.waitForSelector('#cp-stm');
await p.screenshot({path:S+'shots/cpstatut_menu_'+W+'.png'});
await p.click('#cp-stm button.paye');await p.waitForTimeout(400);
const m=await p.evaluate(id=>{const e=getUserData().accounting.expenses.find(x=>x.id===id);return {s:e.statut,v:e.validated,po:e.paidOut,cls:document.querySelector(`#tbl-expenses tr[data-id="${id}"] .cp-stp`).className}},id);
ok(m.s==='paye'&&m.v&&m.po&&m.cls==='cp-stp paye','statut à la main : Payé (et anciennes cases d\'accord)');
// Relier un ancien achat à un compte suivi
await p.click(`#tbl-expenses tr[data-id="${id}"] .cp-stp`);await p.waitForSelector('#cp-stm');
const lien=await p.evaluate(()=>document.querySelectorAll('#cp-stm button.lien').length);
if(lien){
  await p.click('#cp-stm button.lien >> nth=0');await p.waitForTimeout(400);
  const l=await p.evaluate(id=>{const e=getUserData().accounting.expenses.find(x=>x.id===id);return {acc:e.account,st:e.statut,cls:document.querySelector(`#tbl-expenses tr[data-id="${id}"] .cp-stp`).className}},id);
  ok(l.acc&&!l.st&&/lie/.test(l.cls),'ligne reliée au compte '+l.acc+' : statut suivi ('+l.cls+')');
}else ok(true,'aucun compte suivi à relier pour cette firme');
await p.screenshot({path:S+'shots/cpstatut_'+W+'.png'});
const larg=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
ok(larg,'rien ne déborde en largeur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
