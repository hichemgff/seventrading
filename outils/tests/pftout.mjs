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
  // Un membre du seul Scalping, aux comptes de futures : les formules du Scalping de ses marchés (cpfMarchesMembre : les futures ;
  // le forex et la crypto dès qu'il y a un compte), sans le swing seul, et elles seules.
  const cat=getUserData().catalogue, manque=[], trop=[], MM=cpfMarchesMembre(), vu=(f,e)=>cpfPourScalping(f,e)&&!!MM[cpfMarcheDe(f)];
  cpfFirmes().forEach(f=>(f.evals||[]).forEach(e=>{
    if(!(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null))return;
    const k=Object.keys(cat).find(x=>cat[x].cpf&&cat[x].cpf.f===f.id&&cat[x].cpf.p===e.id);
    if(vu(f,e)){if(!k)manque.push(f.id+'/'+e.id)}else if(k)trop.push(f.id+'/'+e.id);
  }));
  const doubles=Object.keys(cat).map(k=>cat[k].cpf&&cat[k].cpf.f?cat[k].cpf.f+'/'+cat[k].cpf.p:null).filter(Boolean).filter((x,i,a)=>a.indexOf(x)!==i);
  const G=simGroupes(cat);
  const noms=[...document.querySelectorAll('.cy2-f .cy2-f-t b')].map(b=>b.textContent);
  const lucid=G.find(g=>g.gammes.some(x=>x.f.cpf&&x.f.cpf.f==='lucid'));
  const firmesSc=cpfFirmes().filter(f=>(f.evals||[]).some(e=>vu(f,e)&&(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null)));
  return {manque,trop,doubles,nbF:G.length,noms,firmes:firmesSc.length,mm:Object.keys(MM).join(),
    lucid:lucid&&lucid.gammes.map(x=>x.f.gamme),
    otp:Object.values(cat).filter(g=>g.cpf&&g.cpf.f==='phidias').map(g=>g.gamme+':'+g.recurrent).join(','),
    listes:document.querySelectorAll('.cy2-f-gam.liste select').length,rails:document.querySelectorAll('.cy2-f-gam:not(.liste)').length};
});
ok(!r.manque.length,'toutes les formules d\'évaluation sont au catalogue'+(r.manque.length?' — manquent '+r.manque.join(', '):''));
ok(!r.trop.length&&r.mm==='futures','ni le swing seul, ni le forex et la crypto (pas de compte chez eux) au catalogue d\'un membre du Scalping'+(r.trop.length?' — en trop : '+r.trop.join(', '):''));
ok(!r.doubles.length,'aucun doublon'+(r.doubles.length?' : '+r.doubles:''));
ok(r.nbF>=r.firmes,'une carte par firme ('+r.nbF+' cartes, '+r.firmes+' firmes au comparateur du Scalping) : '+r.noms.join(' · '));
ok(!r.noms.some(n=>/The5ers/.test(n)),'Cycles du Scalping sans The5ers Futures (swing seul)');
ok(r.lucid&&r.lucid[0]==='Pro (DLL)'&&r.lucid.length===9,'gammes dans l\'ordre du comparateur, sous leur nom : '+(r.lucid||[]).join(', '));
ok(/Express OTP:false/.test(r.otp)&&/Express:true/.test(r.otp),'Phidias : mensuel, sauf OTP ('+r.otp+')');
ok(r.listes>0&&r.rails>0,'rail pour ≤ 3 types courts, liste sinon ('+r.rails+' rails, '+r.listes+' listes)');
// Choisir un type dans la liste
const nom=await p.evaluate(()=>{const s=[...document.querySelectorAll('.cy2-f-gam.liste select')].find(x=>x.options.length===9&&/Lucid/.test(x.closest('.cy2-f').querySelector('.cy2-f-t b').textContent));s.scrollIntoView({block:'center'});return s.closest('.cy2-f').querySelector('.cy2-f-t b').textContent});
await p.waitForTimeout(300);
await p.evaluate(()=>{const s=[...document.querySelectorAll('.cy2-f-gam.liste select')].find(x=>x.options.length===9&&/Lucid/.test(x.closest('.cy2-f').querySelector('.cy2-f-t b').textContent));s.value=s.options[4].value;s.dispatchEvent(new Event('change',{bubbles:true}))});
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
// Un compte chez une firme de crypto : la crypto rejoint Cycles du Scalping (ses formules et sa carte), pas le forex
const cx=await p.evaluate(()=>{
  const d=getUserData(), a0=Object.values(d.accounts)[0];
  d.accounts['HYR-1-C']=Object.assign(JSON.parse(JSON.stringify(a0)),{name:'HYR-1-C',nom:'HyroTrader 50K',propFirm:'HyroTrader',size:50000,phase:'challenge',state:'active',live:false,cpf:{f:'hyrotrader',p:'one-step',t:50000,type:'eval'}});
  ensureSimShape(d);renderSim();
  const cat=d.catalogue, mm=Object.keys(cpfMarchesMembre(d)).join();
  const hy=Object.values(cat).filter(g=>g.cpf&&g.cpf.f==='hyrotrader').length, fx=Object.values(cat).filter(g=>g.cpf&&cpfForex(cpfFirme(g.cpf.f))).length;
  const noms=[...document.querySelectorAll('.cy2-f .cy2-f-t b')].map(b=>b.textContent);
  delete d.accounts['HYR-1-C'];ensureSimShape(d);renderSim();
  const noms2=[...document.querySelectorAll('.cy2-f .cy2-f-t b')].map(b=>b.textContent);
  return {mm,hy,fx,carte:noms.includes('HyroTrader'),apres:noms2.includes('HyroTrader')};
});
ok(cx.mm==='futures,crypto'&&cx.hy===3&&cx.fx===0&&cx.carte&&!cx.apres,'un compte chez HyroTrader : la crypto rejoint Cycles du Scalping, pas le forex ; le compte parti, la carte aussi ('+JSON.stringify(cx)+')');
// Le rangement par enseigne (firmRoot) : une même enseigne sous sa clé la plus courte, jamais deux firmes distinctes du comparateur
const gr=await p.evaluate(()=>({t247:firmRoot('TRADEIFY247',['TRADEIFY','TRADEIFY247']),t5:firmRoot('THE5ERSFUTURES',['THE5ERS','THE5ERSFUTURES']),
  apex:firmRoot('APEXTRADERFUNDING',['APEX','APEXTRADERFUNDING']),lucid:firmRoot('LUCIDPRO',['LUCID','LUCIDPRO']),autre:firmRoot('MAFIRMEPRO',['MAFIRME','MAFIRMEPRO']),
  parc:(simParc().de('Tradeify 247')||{total:0}).total}));
ok(gr.t247==='TRADEIFY247'&&gr.t5==='THE5ERSFUTURES'&&gr.apex==='APEX'&&gr.lucid==='LUCID'&&gr.autre==='MAFIRME'&&gr.parc===0,'Tradeify 247 n’est pas Tradeify, ni The5ers Futures The5ers ; Apex Trader Funding reste Apex, Lucid Pro Lucid ('+JSON.stringify(gr)+')');
// En mode Swing : les formules du swing seul rejoignent le catalogue, Cycles ne montre que les comptes qui gardent la nuit
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1})});await p.waitForTimeout(700);
const sw=await p.evaluate(()=>{
  const d=getUserData();ensureSimShape(d);renderSim();
  const cat=d.catalogue, manque=[];
  cpfFirmes().forEach(f=>(f.evals||[]).forEach(e=>{
    if(!(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null))return;
    if(d.catalogueRetires&&d.catalogueRetires.includes(f.id+'/'+e.id))return;
    // ce que Cycles peut montrer à ce membre : ce qui garde la nuit, et le scalping des marchés où il a des comptes
    if(!cpfPourSwing(f,e)&&!(cpfPourScalping(f,e)&&cpfMarchesMembre(d)[cpfMarcheDe(f)]))return;
    if(!Object.keys(cat).some(x=>cat[x].cpf&&cat[x].cpf.f===f.id&&cat[x].cpf.p===e.id))manque.push(f.id+'/'+e.id);
  }));
  const noms=[...document.querySelectorAll('.cy2-f .cy2-f-t b')].map(b=>b.textContent);
  const attendues=cpfFirmes().filter(f=>(f.evals||[]).some(e=>cpfPourSwing(f,e)&&(e.tailles||[]).some(t=>t.t&&cpfPrix(t)!=null))).map(f=>f.nom);
  return {manque,noms,attendues};
});
ok(!sw.manque.length,'en Swing, toutes les formules que Cycles peut montrer au catalogue'+(sw.manque.length?' — manquent '+sw.manque.join(', '):''));
ok(sw.attendues.every(n=>sw.noms.includes(n))&&!sw.noms.some(n=>/^(Apex|Lucid)/.test(n)),
  'Cycles du Swing : les firmes qui gardent la nuit, sans Apex ni Lucid ('+sw.noms.join(' · ')+')');
await p.screenshot({path:S+'shots/pftout-swing-'+W+'.png'});
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1})});await p.waitForTimeout(700);
const sc=await p.evaluate(()=>[...document.querySelectorAll('.cy2-f .cy2-f-t b')].map(b=>b.textContent));
// (une carte par firme, sous son nom officiel au comparateur : la carte « Apex » du catalogue d'origine se lit « Apex Trader Funding »)
ok(sc.includes('Apex Trader Funding')&&!sc.some(n=>/The5ers/.test(n)),'retour au Scalping : Apex revient, The5ers Futures repart ('+sc.length+' cartes)');
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs:'NO ERRORS');
await fin();
