// Propfirms ← comparateur : logos des firmes et prix repris du comparateur.
//   node pfcpf.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8374,W,H,false);
const shot=async(n,full)=>p.screenshot({path:S+'shots/pfc-'+M+'-'+n+'.png',fullPage:!!full});
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
console.log('ouvert');await empireGros(p);console.log('empire');
await p.evaluate(()=>{
  const db={}; window.__db=db; const cle=a=>a.filter(x=>typeof x==='string').join('/');
  window.fbDb={};
  window.fbFns=Object.assign({},window.fbFns||{},{collection:(_,...a)=>({path:cle(a)}),doc:(_,...a)=>({path:cle(a)}),
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});
      return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async setDoc(d,v){db[d.path]=JSON.parse(JSON.stringify(v))}});
  currentUser={uid:'moi',email:'test@exemple.fr'};
  // Un ancien catalogue modifié à la main : prix perso, reset saisi, et une gamme hors comparateur.
  const d=ensureSimShape(userDataCache);
  d.catalogue.APEXSTANDARD.offres[0].reset=12; d.catalogue.APEXSTANDARD.offres[0].prix=999;
  d.catalogue.EARN2TRADE={nom:'Earn2Trade',gamme:'Gauntlet',recurrent:true,remise:0,tva:0,note:'',offres:[{id:'e2t',taille:50000,prix:170,prix5:0,plein:0,reset:0,activation:0,objectif:3000,perteMax:2000}]};
  delete d.catalogue.EARN2TRADE.cpf;
  switchView('sim');
});
await p.waitForTimeout(800);
const verif=await p.evaluate(()=>{
  const cat=getUserData().catalogue, r=[];
  Object.keys(cat).forEach(k=>{const g=cat[k],pl=cpfPfPlan(g.cpf);if(!pl){r.push(k+' : non relié');return}
    const ok=g.offres.every(o=>{const t=pl.p.tailles.find(x=>+x.t===o.taille);return t&&o.prix===cpfPrix(t)&&o.activation===(+t.activation||0)});
    r.push(k+' → '+pl.f.id+'/'+pl.p.id+' '+g.offres.map(o=>cpfK(o.taille)+'='+o.prix).join(' ')+(ok?' ✓':' ✗'))});
  return r.join('\n')+'\nApex 25K reset gardé : '+cat.APEXSTANDARD.offres.find(o=>o.taille===25000).reset;
});
console.log(verif);
console.log('logos :',await p.evaluate(()=>[...document.querySelectorAll('#sim-cartes .cy2-f')].map(c=>c.querySelector('.cy2-f-t b').textContent+(c.querySelector('.cy2-f-lg.img img')?'🖼':'—')).join(' · ')));
await p.evaluate(()=>document.getElementById('sim-cartes').scrollIntoView()); await p.waitForTimeout(300);
await shot('1-cartes');
console.log('sections retirées (historique, catalogue) :',await p.evaluate(()=>!document.getElementById('sim-cat')&&!document.getElementById('sim-histoire')&&!/historique en dit|Le catalogue/.test(document.getElementById('view-sim').innerText)));
// Ajouter une formule du comparateur (la fonction reste, sans bouton)
await p.evaluate(()=>{cpfPfAjouter()}); await p.waitForTimeout(300);
await shot('3-choisir');
await p.click('.cpf-pf-m button[data-f="apex"][data-p="eod"]'); await p.waitForTimeout(500);
console.log('ajout :',await p.evaluate(()=>{const c=getUserData().catalogue;const k=Object.keys(c).find(x=>c[x].cpf&&c[x].cpf.p==='eod');return k?k+' '+c[k].nom+' · '+c[k].gamme+' '+c[k].offres.length+' tailles':'non'}));
// Délier puis relier la gamme perso
await p.evaluate(()=>{cpfPfRelier('EARN2TRADE')}); await p.waitForTimeout(300);
await p.click('.cpf-pf-m button[data-f="mff"][data-p="rapid"]'); await p.waitForTimeout(400);
console.log('reliée :',await p.evaluate(()=>{const g=getUserData().catalogue.EARN2TRADE;return JSON.stringify(g.cpf)+' '+g.offres.map(o=>o.prix).join(',')}));
await p.evaluate(()=>{cpfPfDelier('EARN2TRADE')}); await p.waitForTimeout(200); await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(300);
console.log('déliée :',await p.evaluate(()=>{const g=getUserData().catalogue.EARN2TRADE;return String(g.cpf)}));
// Le comparateur change un prix : la page Propfirms suit
await p.evaluate(async()=>{const f=JSON.parse(JSON.stringify(CPF_DEPART.firmes.find(x=>x.id==='apex')));f.evals[0].tailles[0].promo=11.11;__db['firmes/apex']=f;await cpfCharger(true)});
await p.waitForTimeout(300);
// la carte d'Apex montre la gamme standard (une autre a pu être choisie plus haut)
await p.evaluate(()=>{const g=simGroupes(getUserData().catalogue).find(x=>x.gammes.some(y=>y.k==='APEXSTANDARD'));if(g)simPick(g.nom,'APEXSTANDARD',null)});await p.waitForTimeout(300);
console.log('prix suivi :',await p.evaluate(()=>getUserData().catalogue.APEXSTANDARD.offres.find(o=>o.taille===25000).prix+' (comparateur 11.11) · carte : '+[...document.querySelectorAll('#sim-cartes .cy2-tl')].map(b=>b.textContent).find(t=>/11[.,]11/.test(t))));
console.log('fenêtres natives :',natives);
console.log('erreurs :',errs.length?errs.join('\n'):'aucune');
await fin();
