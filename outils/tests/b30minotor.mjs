// Before 30 a quitté Minotor (il vit sur before30.vercel.app) : plus d'entrée ni de vue,
// le taux de change de Minotor vit dans data.taux, et l'enregistrement du document de
// Hichem ne touche JAMAIS au champ before30 (mergeFields, deleteField pour un champ retiré).
//   node b30minotor.mjs
import {ouvrir,empireGros,S} from './base.mjs';
const {p,errs,fin}=await ouvrir(8931,1440,900,false);
var ko=0; const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)ko++};
// La vraie sauvegarde, que empireGros remplace.
await p.evaluate(()=>{window.__sv=window.saveUserData});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=window.__sv});
ok(await p.evaluate(()=>!document.querySelector('.nav-b30,#view-before30,#b30-modal-overlay,#b30-imp-overlay,#b30-jour-overlay')),'plus d’entrée, de vue ni de fenêtre Before 30');
await p.evaluate(()=>switchView('before30')); await p.waitForTimeout(400);
ok(await p.evaluate(()=>currentView==='home'&&document.getElementById('view-home').classList.contains('active')),'un ancien lien vers Before 30 ramène à l’accueil');
// Le taux : repris une fois de Before 30, puis propre à Minotor.
ok(await p.evaluate(()=>{const d=getUserData();delete d.taux;d.before30={taux:1.2,tauxMaj:B30_TAUX_MAJ};return jdTaux(d)===1.2&&echTaux(d)===1.2}),'taux repris de l’ancien Before 30');
ok(await p.evaluate(async()=>{await outilSetTaux('1.1');const d=getUserData();return d.taux===1.1&&d.before30.taux===1.2&&jdTaux(d)===1.1}),'le convertisseur écrit data.taux, jamais before30');
// L'enregistrement.
const r=await p.evaluate(async()=>{
  const ecrits=[];
  window.fbDb={};
  class FP{constructor(...s){this.s=s}}
  window.fbFns=Object.assign({},window.fbFns||{},{doc:(_,...a)=>({path:a.join('/')}),FieldPath:FP,deleteField:()=>({__suppr:1}),
    setDoc:async(ref,v,o)=>{ecrits.push({path:ref.path,cles:Object.keys(v),suppr:Object.keys(v).filter(k=>v[k]&&v[k].__suppr),
      champs:o&&o.mergeFields?o.mergeFields.map(f=>f instanceof FP?f.s.join('.'):f):null})}});
  // Hichem : un champ retiré doit être effacé, before30 jamais écrit.
  currentUser={uid:'h',email:'hichemgff@gmail.com'};
  const d=getUserData(); d.before30={moves:[{id:1}]}; d.vieux=1; window._jdCles=Object.keys(d).filter(k=>k!=='before30');
  delete d.vieux;
  saveUserData(d); await new Promise(f=>setTimeout(f,600));
  // Un autre membre : le document entier, comme avant.
  currentUser={uid:'x',email:'autre@exemple.com'};
  saveUserData(getUserData()); await new Promise(f=>setTimeout(f,600));
  return ecrits;
});
const h=r[0], x=r[1];
ok(h&&h.path==='users/h'&&h.cles.indexOf('before30')<0&&h.champs&&h.champs.indexOf('before30')<0&&h.champs.length===h.cles.length,'Hichem : chaque champ remplacé tel quel, before30 jamais écrit ('+(h&&h.cles.length)+' champs)');
ok(h&&h.suppr.join()==='vieux','Hichem : un champ retiré est effacé (deleteField)');
ok(x&&x.path==='users/x'&&x.champs===null,'un autre membre : document entier, comme avant');
ok(!errs.length,'aucune erreur'+(errs.length?' :\n  '+errs.join('\n  '):''));
await fin();
console.log(ko?ko+' échec(s)':'tout est bon'); process.exit(ko?1:0);
