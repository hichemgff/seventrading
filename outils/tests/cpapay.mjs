// Le centre d'ajout en mode payout : firme, compte financé, demandé → reçu (profit split), lien au compte ; journal sans colonne Commentaire.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8435,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>switchView('compta-global'));await p.waitForTimeout(1000);
await p.evaluate(()=>cpVue('j'));await p.waitForTimeout(600);
const jr=await p.evaluate(()=>{cpOnglet('g','pay');const b=document.querySelector('#cp-j-g .cpj-r');return {n:document.querySelectorAll('#cp-j-g .cpj-r').length,champs:document.querySelectorAll('#cp-j-g .cpj-r input').length,
  t:b&&b.querySelector('.cpj-t b').textContent}});
ok(jr.n>0&&!jr.champs&&/^Payout/.test(jr.t||''),'le journal des payouts en lignes du Wallet, sans champ ni colonne Commentaire ('+jr.n+' lignes, « '+jr.t+' »)');
const n0=await p.evaluate(()=>getUserData().accounting.payouts.length);
await p.click('#cp-g .cp-tete button:has-text("Payout")');await p.waitForSelector('#cpa.on');
ok(await p.evaluate(()=>CPA.mode==='pay'&&/payouts/.test(document.querySelector('#cpa h2').textContent)&&document.querySelectorAll('#cpa .cpa-tabs button').length===3),'fenêtre en mode payout');
// Une firme qui a des comptes financés
const c=await p.evaluate(()=>{const L=cpaComptesFinances('').filter(x=>!x.crame);return L[0]});
await p.evaluate(c=>{const F=cpaFirmeDe(c.firme);if(F)cpaPFirme(F.id)},c);
const chips=await p.evaluate(()=>[...document.querySelectorAll('#cpa .cpa-form .cpa-chip')].map(b=>b.textContent));
ok(chips.some(t=>t.startsWith(c.nom)),'comptes financés de la firme proposés : '+chips.slice(0,4).join(', '));
await p.evaluate(cle=>cpaPCompte(cle),c.cle);
await p.fill('#cpa input[aria-label="Montant demandé"]','1000');
const est=await p.evaluate(()=>cpaPMontants());
ok(est.recuE>0&&est.recuE<=1000&&Math.abs(est.recuE-1000*est.sp/100)<0.01,'reçu estimé avec le split '+est.sp+' % : '+est.recuE);
await p.waitForTimeout(600);await p.screenshot({path:S+'shots/cpapay_'+W+'.png'});
await p.click('#cpa .cpa-recap .cp-btn');
const g=await p.evaluate(()=>CPA.lot[0]);
ok(g.kind==='pay'&&g.brut===1000&&g.pu===est.recuE&&g.compte===c.nom,'payout dans le lot : '+g.libelle);
await p.click('#cpa .cpa-go');await p.waitForTimeout(800);
const r=await p.evaluate(c=>{const d=getUserData();const row=d.accounting.payouts[d.accounting.payouts.length-1];const L=cptaLienDe(d,row.id);
  return {n:d.accounting.payouts.length,brut:row.brut,amount:row.amount,auto:!!row.brutAuto,lien:!!L&&L.nom===c.cle}},c);
ok(r.n===n0+1&&r.brut===1000&&r.amount===est.recuE&&!r.auto,'enregistré : demandé 1000, reçu '+r.amount);
ok(r.lien,'le payout sort du compte financé (lié)');
// Coller un tableau en mode payout
await p.evaluate(()=>cpaOuvrir('coller','g','pay'));
await p.fill('#cpa-tab','12/09/2026;Topstep;;850\n13/09/2026;Apex;;1200');
await p.click('#cpa .cpa-coller .cp-btn.cp-or');
ok(await p.evaluate(()=>CPA.lot.length===2&&CPA.lot.every(g=>g.kind==='pay')),'tableau collé en payouts');
await p.evaluate(()=>{CPA.lot=[];cpaFermer(true)});
const larg=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
ok(larg,'rien ne déborde en largeur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
