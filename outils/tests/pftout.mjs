// Propfirms : toutes les formules d'évaluation du comparateur, toutes les firmes, même structure.
//   node pftout.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8393,W,H,false);
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{switchView('sim')});await p.waitForTimeout(1000);
const r=await p.evaluate(()=>{
  // Un membre du seul Scalping : les formules du Scalping (futures, sans le forex ni le swing seul), et elles seules.
  const cat=getUserData().catalogue, manque=[], trop=[];
  cpfFirmes().forEach(f=>(f.evals||[]).forEach(e=>{
    if(!(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null))return;
    const k=Object.keys(cat).find(x=>cat[x].cpf&&cat[x].cpf.f===f.id&&cat[x].cpf.p===e.id);
    if(cpfPourScalping(f,e)){if(!k)manque.push(f.id+'/'+e.id)}else if(k)trop.push(f.id+'/'+e.id);
  }));
  const doubles=Object.keys(cat).map(k=>cat[k].cpf&&cat[k].cpf.f?cat[k].cpf.f+'/'+cat[k].cpf.p:null).filter(Boolean).filter((x,i,a)=>a.indexOf(x)!==i);
  const G=simGroupes(cat);
  const noms=[...document.querySelectorAll('.cy2-f .cy2-f-t b')].map(b=>b.textContent);
  const lucid=G.find(g=>g.gammes.some(x=>x.f.cpf&&x.f.cpf.f==='lucid'));
  const firmesSc=cpfFirmes().filter(f=>(f.evals||[]).some(e=>cpfPourScalping(f,e)&&(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null)));
  return {manque,trop,doubles,nbF:G.length,noms,firmes:firmesSc.length,
    lucid:lucid&&lucid.gammes.map(x=>x.f.gamme),
    otp:Object.values(cat).filter(g=>g.cpf&&g.cpf.f==='phidias').map(g=>g.gamme+':'+g.recurrent).join(','),
    listes:document.querySelectorAll('.cy2-f-gam.liste select').length,rails:document.querySelectorAll('.cy2-f-gam:not(.liste)').length};
});
ok(!r.manque.length,'toutes les formules d\'évaluation sont au catalogue'+(r.manque.length?' — manquent '+r.manque.join(', '):''));
ok(!r.trop.length,'ni forex ni swing seul au catalogue d\'un membre du Scalping'+(r.trop.length?' — en trop : '+r.trop.join(', '):''));
ok(!r.doubles.length,'aucun doublon'+(r.doubles.length?' : '+r.doubles:''));
ok(r.nbF>=r.firmes,'une carte par firme ('+r.nbF+' cartes, '+r.firmes+' firmes au comparateur du Scalping) : '+r.noms.join(' · '));
ok(!r.noms.some(n=>/The5ers/.test(n)),'Cycles du Scalping sans The5ers Futures (swing seul)');
ok(r.lucid&&r.lucid[0]==='Pro (DLL)'&&r.lucid.length===9,'gammes dans l\'ordre du comparateur, sous leur nom : '+(r.lucid||[]).join(', '));
ok(/Express OTP:false/.test(r.otp)&&/Express:true/.test(r.otp),'Phidias : mensuel, sauf OTP ('+r.otp+')');
ok(r.listes>0&&r.rails>0,'rail pour ≤ 3 types courts, liste sinon ('+r.rails+' rails, '+r.listes+' listes)');
// Choisir un type dans la liste
const nom=await p.evaluate(()=>{const s=[...document.querySelectorAll('.cy2-f-gam.liste select')].find(x=>x.options.length===9);s.scrollIntoView({block:'center'});return s.closest('.cy2-f').querySelector('.cy2-f-t b').textContent});
await p.waitForTimeout(300);
await p.evaluate(()=>{const s=[...document.querySelectorAll('.cy2-f-gam.liste select')].find(x=>x.options.length===9);s.value=s.options[4].value;s.dispatchEvent(new Event('change',{bubbles:true}))});
await p.waitForTimeout(400);
const ch=await p.evaluate(n=>{const c=[...document.querySelectorAll('.cy2-f')].find(x=>x.querySelector('.cy2-f-t b').textContent===n);const s=c.querySelector('.cy2-f-gam.liste select');
  return {v:s.options[s.selectedIndex].text,note:c.querySelector('.cy2-f-note').textContent}},nom);
ok(ch.v==='Direct'&&/Direct/.test(ch.note),'choisir un type dans la liste : '+ch.v+' — '+ch.note);
await p.screenshot({path:S+'shots/pftout-'+W+'.png'});
// Retirer une gamme : elle ne revient pas
await p.evaluate(()=>{const cat=getUserData().catalogue;const k=Object.keys(cat).find(x=>cat[x].cpf&&cat[x].cpf.f==='bulenox'&&cat[x].cpf.p==='momentum-eod');simDelFirme(k)});
await p.waitForTimeout(400);
await p.evaluate(()=>{ensureSimShape(getUserData());renderSim()});await p.waitForTimeout(300);
const ret=await p.evaluate(()=>{const d=getUserData();return {la:Object.values(d.catalogue).some(g=>g.cpf&&g.cpf.f==='bulenox'&&g.cpf.p==='momentum-eod'),ret:d.catalogueRetires}});
ok(!ret.la&&ret.ret.includes('bulenox/momentum-eod'),'une gamme retirée ne revient pas : '+JSON.stringify(ret.ret));
// Délier : pas de doublon ajouté ensuite
await p.evaluate(()=>{cpfPfDelier('APEXSTANDARD')});await p.waitForSelector('.cpf-dlg [data-ok]');await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(400);
const dl=await p.evaluate(()=>{const d=getUserData();ensureSimShape(d);return Object.values(d.catalogue).filter(g=>g.cpf&&g.cpf.f==='apex'&&g.cpf.p==='intraday').length+' / '+d.catalogue.APEXSTANDARD.cpf});
ok(dl==='0 / false','gamme déliée : la formule n\'est pas rajoutée en double ('+dl+')');
// En mode Swing : les formules du swing seul rejoignent le catalogue, Cycles ne montre que les comptes qui gardent la nuit
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1})});await p.waitForTimeout(700);
const sw=await p.evaluate(()=>{
  const d=getUserData();ensureSimShape(d);renderSim();
  const cat=d.catalogue, manque=[];
  cpfFirmes().forEach(f=>(f.evals||[]).forEach(e=>{
    if(!(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null))return;
    if(d.catalogueRetires&&d.catalogueRetires.includes(f.id+'/'+e.id))return;
    if(!Object.keys(cat).some(x=>cat[x].cpf&&cat[x].cpf.f===f.id&&cat[x].cpf.p===e.id))manque.push(f.id+'/'+e.id);
  }));
  const noms=[...document.querySelectorAll('.cy2-f .cy2-f-t b')].map(b=>b.textContent);
  const attendues=cpfFirmes().filter(f=>(f.evals||[]).some(e=>cpfPourSwing(f,e)&&(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null))).map(f=>f.nom);
  return {manque,noms,attendues};
});
ok(!sw.manque.length,'en Swing, toutes les formules au catalogue'+(sw.manque.length?' — manquent '+sw.manque.join(', '):''));
ok(sw.attendues.every(n=>sw.noms.includes(n))&&!sw.noms.includes('Apex')&&!sw.noms.includes('Lucid'),
  'Cycles du Swing : les firmes qui gardent la nuit, sans Apex ni Lucid ('+sw.noms.join(' · ')+')');
await p.screenshot({path:S+'shots/pftout-swing-'+W+'.png'});
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1})});await p.waitForTimeout(700);
const sc=await p.evaluate(()=>[...document.querySelectorAll('.cy2-f .cy2-f-t b')].map(b=>b.textContent));
ok(sc.includes('Apex')&&!sc.some(n=>/The5ers/.test(n)),'retour au Scalping : Apex revient, The5ers Futures repart ('+sc.length+' cartes)');
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs:'NO ERRORS');
await fin();
