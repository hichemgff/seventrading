// Le registre des payouts : demandé (le profit) / reçu (ta part : il sort du compte) / part de la firme,
// et la liaison registre ↔ compte financé dans les deux sens.
//   node payreg.mjs
import {ouvrir,empireGros,S} from './base.mjs';
const {p,errs,fin}=await ouvrir(8412,1440,900,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
const ok=(c,m)=>console.log((c?'OK  ':'ÉCHEC')+' '+m);
const r=await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const D=getUserData(),A=D.accounts;
  const fund=Object.keys(A).filter(k=>A[k].phase==='funded');
  const [k1,k2]=fund, a1=A[k1], a2=A[k2];
  const tot=a=>payoutsTotal(a.funded);
  const o={};
  o.avant1=tot(a1);o.avant2=tot(a2);
  // Une ligne saisie à la main : le reçu seul → le compte perd le reçu ÷ split
  addPayout();const P=D.accounting.payouts,row=P[P.length-1];
  editRow('pay',row.id,'account',nomCompte(a1));editRow('pay',row.id,'amount','439');
  o.sp=splitDefaut(a1,0);o.estime=tot(a1)-o.avant1;o.auto=[row.brut,!!row.brutAuto];
  // Le demandé : c'est lui qui sort du compte
  editRow('pay',row.id,'brut','600');o.brut=tot(a1)-o.avant1;
  // Le reçu change (frais) : le compte ne bouge pas
  editRow('pay',row.id,'amount','420');o.apresRecu=tot(a1)-o.avant1;o.garde=[row.brut,!!row.brutAuto];
  editRow('pay',row.id,'brut','');o.retourAuto=[row.brut,!!row.brutAuto];editRow('pay',row.id,'brut','600');
  // Changer de compte : le montant revient au premier, part sur le second
  editRow('pay',row.id,'account',nomCompte(a2));o.retour1=tot(a1)-o.avant1;o.part2=tot(a2)-o.avant2;
  // Supprimer la ligne : rendu au compte
  delRow('pay',row.id);o.supp2=tot(a2)-o.avant2;
  // Depuis le compte : un payout signalé crée la ligne (demandé et reçu)
  const pd=a1.funded;if(!Array.isArray(pd.retraits))pd.retraits=[];
  const ret={date:todayISO(),montant:1000,split:90};pd.retraits.push(ret);
  cptaPayoutSync(D,k1,ret,'cpta',1000,todayISO(),90,'Payout signalé sur le compte');
  const lig=D.accounting.payouts.find(x=>x.id===ret.cpta);o.ligne=[lig.brut,lig.amount];
  // Le reçu corrigé à la main survit à une mise à jour venue du compte
  editRow('pay',lig.id,'amount','871');cptaPayoutSync(D,k1,ret,'cpta',1000,'2026-10-01',90,'Payout signalé sur le compte');
  o.recuGarde=lig.amount;o.compteGarde=ret.montant;
  // Rattrapage : une ligne d'autrefois, nommant un compte, sans lien
  D.accounting.payouts.push({id:'vieux1',date:'2026-09-02',propfirm:a2.propFirm,account:nomCompte(a2),amount:300,comment:''});
  const avant=tot(a2);o.chg=cptaVersComptes(D);o.ratt=tot(a2)-avant;o.chg2=cptaVersComptes(D);
  const v=D.accounting.payouts.find(x=>x.id==='vieux1');o.vieux=[v.brut,!!v.brutAuto];
  return o;
});
console.log(JSON.stringify(r));
// Ta part sort du compte (27 octobre 2026) : une ligne neuve fait perdre au compte le reçu (ta part) ; le demandé est le profit
// qu'elle consomme (reçu ÷ split), la part de la firme reste dans le compte.
ok(r.estime===439,'reçu seul : le compte perd le reçu, ta part ('+r.estime+' $, split '+r.sp+' %)');
ok(r.auto[1]&&Math.abs(r.auto[0]-Math.round(439*10000/r.sp)/100)<0.01,'reçu seul : le demandé (le profit) est rempli d\'après le comparateur (auto)');
ok(r.brut===439,'demandé saisi (600 $ de profit) : le compte perd toujours le reçu, 439 $');
ok(r.garde[0]===600&&!r.garde[1],'demandé saisi : gardé quand le reçu change');
ok(r.retourAuto[1]&&r.retourAuto[0]>0,'demandé effacé : l\'estimation revient');
ok(r.apresRecu===420,'reçu modifié : le compte suit le reçu (420 $)');
ok(r.retour1===0&&r.part2===420,'changement de compte : rendu au premier, retiré du second');
ok(r.supp2===0,'ligne supprimée : rendu au compte');
ok(r.ligne[0]===1000&&r.ligne[1]===900,'payout du compte → ligne demandé 1000 / reçu 900');
ok(r.recuGarde===871&&r.compteGarde===1000,'reçu saisi gardé, le compte garde le demandé');
ok(r.chg===true&&r.ratt>0&&r.chg2===false,'rattrapage au chargement, une seule fois');
ok(r.vieux[1]&&r.vieux[0]>0,'ancienne ligne : demandé rempli au chargement');
await p.evaluate(()=>{switchView('compta-global');cpVue('j')});await p.waitForTimeout(800);
await p.evaluate(()=>{cpOnglet('g','pay');document.querySelector('#cp-j-g .cpj-r').click()});await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/payreg.png'});
console.log('la feuille d’un payout :',await p.evaluate(()=>[...document.querySelectorAll('.cpj-f .cpj-li-l')].map(t=>t.firstChild.textContent).join(' | ')));
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
