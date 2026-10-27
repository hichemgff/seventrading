// Un financé TPT PRO 25K (le cas de l'utilisateur) : sans buffer saisi, la règle de la firme (buffer = drawdown,
// 1 500 $) ; l'anneau montre le gain encore dans le compte ; « Payé avec le solde » : 90 $ sortent du solde sans
// compter comme un payout, la dépense du compte acheté passe à 0 $ ; annuler la sortie remet tout.
// Le retirable = ta part (80 %, le profit split du PRO) de ce qui dépasse le buffer (27 octobre 2026).
//   node solde.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8436,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const d=getUserData();
  const pls=[647,312,-34,250,280,300,320,330,398,99];
  d.accounts['TPT-T']={displayName:'TPT PRO N° 903371854',propFirm:'Take Profit Trader',size:25000,phase:'funded',state:'active',
    funded:{days:pls.map((v,i)=>({date:'2026-10-'+String(i+1).padStart(2,'0'),pl:v,status:'validated'})),retraits:[{date:'2026-10-05',montant:609,split:80},{date:'2026-10-08',montant:378,split:80}]}};
  ensureAccountingShape(d).accounting.expenses.push({id:'dep90',date:'2026-10-09',propfirm:'Take Profit Trader',account:'TPT 25K du 09/10',price:90,validated:false,paidOut:false,comment:''});
  openPhase('funded');switchView('dashboard');
});
await p.waitForTimeout(1200);
const etat=()=>p.evaluate(()=>{const d=getUserData(),a=d.accounts['TPT-T'],C=fundedCycle(a,a.funded),dep=d.accounting.expenses.find(e=>e.id==='dep90');
  return {B:C.B,src:C.bSrc,solde:C.solde,libre:C.libre,n:C.n,etape:C.etape,nPay:payoutsListe(a.funded).length,pays:(d.accounting.payouts||[]).length,prix:dep.price,lie:!!dep.payeSolde,
    carte:(((document.querySelector('.account-card[data-name="TPT-T"] .cpt-pl')||{}).dataset||{}).v||'')}});
let e=await etat();
ok(e.B===1500&&e.src==='firme','sans buffer saisi : la règle de Take Profit Trader, buffer $'+e.B+' ('+e.src+')');
ok(e.solde===26915&&e.libre===332&&e.n===3&&e.etape==='dispo','solde $26,915 : retirable $'+e.libre+' (80 % des $415 au-dessus des $1,500), payout n°'+e.n+' '+e.etape);
ok(e.carte==='1915','l’anneau de la carte : le gain dans le compte ($'+e.carte+')');
const pays0=e.pays;
// le menu ⋯ propose la sortie
const menu=await p.evaluate(()=>{const b=document.querySelector('.account-card[data-name="TPT-T"] .cpt-mb');b.click();const t=(document.querySelector('.cpt-menu')||{}).textContent||'';document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return t});
ok(/Payé avec le solde/.test(menu),'menu ⋯ : « Payé avec le solde »');
await p.evaluate(()=>{document.querySelectorAll('.cpt-menu').forEach(m=>m.remove());openAccountPage('TPT-T')});await p.waitForTimeout(2200);
const hero=await p.evaluate(()=>(document.querySelector('#modal-hero .cpt-fh-pl')||{}).textContent||'');
ok(/\+\$1,915/.test(hero)&&/7,66 %/.test(hero)&&/P&L des séances \+\$2,902/.test(hero),'fiche : '+hero);
// Payé avec le solde : 90 $ le 09/10, la dépense du compte passe à 0 $
await p.evaluate(()=>{const b=[...document.querySelectorAll('.cpd-rt .cpd-bt')].find(x=>/Payé avec le solde/.test(x.textContent));b.scrollIntoView({block:'center'});b.click()});
await p.waitForTimeout(400);
await p.fill('.cpf-dlg input[data-k="montant"]','90');await p.fill('.cpf-dlg input[data-k="lib"]','Le compte du 09/10');await p.fill('.cpf-dlg input[data-k="date"]','09/10/2026');
await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(500);
const conf=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Passer à 0/.test(x.textContent));if(b){b.click();return true}return false});
ok(conf,'la dépense correspondante est proposée (« Passer à 0 $ »)');
await p.waitForTimeout(1300);
e=await etat();
ok(e.solde===26825&&e.libre===260&&e.etape==='payout','après la sortie : solde $'+e.solde+', retirable $'+e.libre+' ('+e.etape+')');
ok(e.nPay===2&&e.n===3&&e.pays===pays0,'pas un payout : '+e.nPay+' payouts, prochain n°'+e.n+', comptabilité '+e.pays+' lignes');
ok(e.prix===0&&e.lie,'la dépense du compte passe à $0 (liée)');
const vu=await p.evaluate(()=>({der:(document.querySelector('#cpd-courbe .cpd-et.der')||{}).textContent||'',pl:(document.querySelector('#modal-hero .cpt-pl')||{}).textContent||'',
  so:(document.querySelector('.cpd-rt .po-l.so')||{}).textContent||'',hero:(document.querySelector('#modal-hero .cpt-fh-pl')||{}).textContent||''}));
ok(/1,825/.test(vu.der)&&/1,825/.test(vu.pl),'courbe et anneau suivent : '+vu.der+' / '+vu.pl);
ok(/Le compte du 09\/10/.test(vu.so)&&/−\$90/.test(vu.so)&&/\$90 payés avec le solde/.test(vu.hero),'la sortie est listée et nommée : '+vu.so.replace(/\s+/g,' ').trim());
await p.evaluate(()=>{const e=document.querySelector('.cpd-rt .po-l.so');e&&e.scrollIntoView({block:'center'})});await p.waitForTimeout(400);
const z=await p.$('.cpd-rt');if(z)await z.screenshot({path:S+'shots/solde_retraits.png'});
// Annuler la sortie : le solde et la dépense reviennent
await p.evaluate(()=>document.querySelector('.cpd-rt .po-l.so .po-x').click());await p.waitForTimeout(400);
await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(1100);
e=await etat();
ok(e.solde===26915&&e.libre===332&&e.prix===90&&!e.lie,'sortie annulée : solde $'+e.solde+', retirable $'+e.libre+', dépense $'+e.prix);
// Buffer à 0 : aucun buffer, choisi ; vide : la règle revient
await p.evaluate(async()=>{await bufferChoisir('0')});e=await etat();
ok(e.B===0&&e.libre===1532,'buffer à 0 : aucun buffer, retirable $'+e.libre+' (80 % du gain)');
await p.evaluate(async()=>{await bufferChoisir('')});e=await etat();
ok(e.B===1500&&e.src==='firme','champ vidé : la règle de la firme revient ($'+e.B+')');
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.join(' | '):'aucune erreur');
await fin();
