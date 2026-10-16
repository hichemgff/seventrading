// Statut des lignes d'achat, dans le journal façon Wallet : plus de cases à cocher, une pastille lue sur le compte (payouts ×N)
// ou choisie à la main dans la feuille « Modifier », relier un ancien achat à un compte suivi.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8437,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>{switchView('compta-global');cpVue('j')});await p.waitForTimeout(900);
await p.evaluate(()=>{cpOnglet('g','dep');cpPlus('g',0)});await p.waitForTimeout(300);
const a=await p.evaluate(()=>({cases:document.querySelectorAll('#cp-g input[type=checkbox]').length,
  lies:document.querySelectorAll('#cp-j-g .cpj-st .cpj-st-l').length,vides:document.querySelectorAll('#cp-j-g .cpj-st.vide').length,
  etats:[...new Set([...document.querySelectorAll('#cp-j-g .cpj-st')].map(s=>s.className.replace('cpj-st','').trim()))].sort().join(',')}));
ok(a.cases===0&&a.lies>0,'plus de cases à cocher ; statuts lus sur les comptes : '+a.lies+' · à préciser : '+a.vides+' ('+a.etats+')');
// Plusieurs payouts sur un même compte → « Payé ×3 »
const x=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts;
  const e=d.accounting.expenses.find(e=>{const n=Object.keys(A).find(k=>nomCompte(A[k]).toLowerCase()===String(e.account||'').toLowerCase()||k.toLowerCase()===String(e.account||'').toLowerCase());return n&&A[n].phase!=='funded'&&Object.keys(A).some(k=>A[k].sourceChallengeName===n)});
  const n=Object.keys(A).find(k=>nomCompte(A[k]).toLowerCase()===String(e.account).toLowerCase()||k.toLowerCase()===String(e.account).toLowerCase());
  const f=A[Object.keys(A).find(k=>A[k].sourceChallengeName===n)];
  f.funded.retraits=(f.funded.retraits||[]).concat([{date:'2026-09-01',montant:500},{date:'2026-09-15',montant:700},{date:'2026-09-29',montant:800}]);
  e.comment='Achat suivi';   // une ligne à elle (pas regroupée avec un achat identique)
  renderGlobal();cpPlus('g',0);
  const b=document.querySelector('#cp-j-g .cpj-r[data-id="'+e.id+'"]');
  return {id:e.id,txt:b&&b.querySelector('.cpj-st').textContent,lie:!!(b&&b.querySelector('.cpj-st-l')),n:payoutsListe(f.funded).length};
});
ok(new RegExp('Payé ×'+x.n).test(x.txt||'')&&x.lie,'plusieurs payouts sur un compte : « '+x.txt+' » (lu sur le compte)');
// Sa feuille : le statut lu sur le compte, un clic mène à sa fiche
await p.evaluate(id=>document.querySelector('#cp-j-g .cpj-r[data-id="'+id+'"]').scrollIntoView({block:'center'}),x.id);
await p.click(`#cp-j-g .cpj-r[data-id="${x.id}"]`);await p.waitForTimeout(400);
const fl=await p.evaluate(()=>{const b=document.querySelector('.cpj-f .cp-stp');return b&&{cls:b.className,tip:b.dataset.tip,sous:b.closest('.cpj-li').querySelector('small').textContent}});
ok(fl&&/paye lie/.test(fl.cls)&&/Lu sur le compte/.test(fl.tip)&&fl.sous==='Lu sur le compte','dans la feuille : « '+(fl&&fl.sous)+' », la bulle : '+(fl&&fl.tip));
await p.evaluate(()=>cpjFermer(true));
// Statut choisi à la main, dans la feuille
const id=await p.evaluate(()=>{const s=document.querySelector('#cp-j-g .cpj-r[data-t=exp] .cpj-st.vide');const b=s.closest('.cpj-r');b.scrollIntoView({block:'center'});return b.dataset.id});
await p.click(`#cp-j-g .cpj-r[data-id="${id}"]`);await p.waitForTimeout(400);
await p.click('.cpj-f .cp-stp');await p.waitForSelector('#cp-stm');
await p.screenshot({path:S+'shots/cpstatut_menu_'+W+'.png'});
await p.click('#cp-stm button.paye');await p.waitForTimeout(400);
const m=await p.evaluate(id=>{const e=getUserData().accounting.expenses.find(x=>x.id===id);const b=document.querySelector(`#cp-j-g .cpj-r[data-id="${id}"]`);
  return {s:e.statut,v:e.validated,po:e.paidOut,cls:document.querySelector('.cpj-f .cp-stp').className,ligne:b&&b.querySelector('.cpj-st').className}},id);
ok(m.s==='paye'&&m.v&&m.po&&m.cls==='cp-stp paye'&&/paye/.test(m.ligne||''),'statut à la main : Payé (et anciennes cases d\'accord), la feuille et la ligne le disent');
// Échap ferme le menu, pas la feuille
await p.click('.cpj-f .cp-stp');await p.waitForSelector('#cp-stm');
await p.keyboard.press('Escape');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!document.getElementById('cp-stm')&&!!CPJ),'Échap ferme le menu de l’issue, la feuille reste ouverte');
// Au clavier : le menu prend le focus, les flèches s'y promènent, Entrée choisit ; le focus revient au statut de la feuille
await p.click('.cpj-f .cp-stp');await p.waitForSelector('#cp-stm');
const k1=await p.evaluate(()=>{const B=[...document.querySelectorAll('#cp-stm button')];return {dans:B.indexOf(document.activeElement),on:B.findIndex(b=>b.classList.contains('on'))}});
await p.keyboard.press('Home');const k2=await p.evaluate(()=>[...document.querySelectorAll('#cp-stm button')].indexOf(document.activeElement));
await p.keyboard.press('ArrowDown');const k3=await p.evaluate(()=>(document.activeElement||{}).className);
await p.keyboard.press('Escape');await p.waitForTimeout(200);
const k4=await p.evaluate(()=>({menu:!!document.getElementById('cp-stm'),focus:!!(document.activeElement&&document.activeElement.matches('.cpj-f .cp-stp')),cpj:!!CPJ}));
await p.click('.cpj-f .cp-stp');await p.waitForSelector('#cp-stm');
await p.keyboard.press('Home');await p.keyboard.press('Enter');await p.waitForTimeout(400);
const k5=await p.evaluate(id=>({s:getUserData().accounting.expenses.find(x=>x.id===id).statut,menu:!!document.getElementById('cp-stm'),focus:!!(document.activeElement&&document.activeElement.matches('.cpj-f .cp-stp'))}),id);
ok(k1.dans===k1.on&&k2===0&&/valide/.test(k3)&&!k4.menu&&k4.focus&&k4.cpj&&k5.s==='cours'&&!k5.menu&&k5.focus,
  'au clavier : le menu prend le focus (l’issue choisie), Début et ↓ s’y promènent, Échap rend le focus au statut, Entrée choisit (« En cours ») et le focus revient');
// Un clic sur le statut ouvre le menu, un second clic le referme
await p.click('.cpj-f .cp-stp');await p.waitForSelector('#cp-stm');await p.click('.cpj-f .cp-stp');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('cp-stm')&&!!CPJ),'un second clic sur le statut referme le menu');
// Relier un ancien achat à un compte suivi
await p.click('.cpj-f .cp-stp');await p.waitForSelector('#cp-stm');
const lien=await p.evaluate(()=>document.querySelectorAll('#cp-stm button.lien').length);
if(lien){
  await p.click('#cp-stm button.lien >> nth=0');await p.waitForTimeout(400);
  const l=await p.evaluate(id=>{const e=getUserData().accounting.expenses.find(x=>x.id===id);const c=document.querySelector('.cpj-f [data-k=account]');
    return {acc:e.account,st:e.statut,cls:(document.querySelector('.cpj-f .cp-stp')||{}).className,champ:c&&c.value}},id);
  ok(l.acc&&!l.st&&/lie/.test(l.cls||'')&&l.champ===l.acc,'ligne reliée au compte '+l.acc+' : statut suivi ('+l.cls+'), le champ Compte de la feuille suit');
}else ok(true,'aucun compte suivi à relier pour cette firme');
await p.screenshot({path:S+'shots/cpstatut_'+W+'.png'});
// Après un choix du menu, Échap ferme bien la feuille (plus d'écouteur oublié qui avalerait la touche)
await p.focus('.cpj-f .cp-stp');await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!CPJ&&!document.querySelector('#cpj-ov.on')),'après un choix, Échap ferme la feuille');
await p.evaluate(()=>cpjFermer(true));
const larg=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
ok(larg,'rien ne déborde en largeur');
ok(!natives&&!errs.length,'aucune fenêtre native, aucune erreur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
