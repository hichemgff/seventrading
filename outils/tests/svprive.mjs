import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const {p,errs,fin}=await ouvrir(8761,1440,900,false);
await empireGros(p);await communaute(p);
const L=(...a)=>console.log(...a);
await p.evaluate(()=>{getUserData().social.bio='Ma bio';getUserData().social.ville='Paris';switchView('commu');soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});
await p.waitForTimeout(2000);
L('avant :',await p.evaluate(()=>JSON.stringify({pub:Object.keys(__db['public/moi']||{}),jours:Object.keys((__db['partage/moi']||{}).jours||{}).length})));
// 1. Je passe en privé
await p.evaluate(()=>{sfProfil(sfMoi())});await p.waitForTimeout(1200);
await p.evaluate(()=>spEditer());await p.waitForTimeout(300);
await p.click('label.cm-sw:has(#sp-prive)');await p.click('.cm-sheet-pied .cm-dore');await p.waitForTimeout(1200);
L('après :',await p.evaluate(()=>JSON.stringify({prive:getUserData().social.prive,pub:__db['public/moi'],partage:__db['partage/moi']})));
L('rappel profil :',await p.evaluate(()=>(document.querySelector('.cm-pf-li.prive')||{}).innerText));
await p.screenshot({path:S+'shots/prive_moi.png'});
await p.evaluate(()=>socOnglet('fil'));await p.waitForTimeout(900);
L('rappel compositeur :',await p.evaluate(()=>(document.querySelector('.cm-compo-prive')||{}).innerText));
// 2. Ce que voient les autres d'un trader privé (SniperNQ)
await p.evaluate(()=>{__db['public/u3']={pseudo:'SniperNQ',visible:false,prive:true,stats:{pay:0,jours:{}},maj:Date.now()};soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});
await p.waitForTimeout(2000);
L('fil sans SniperNQ :',await p.evaluate(()=>[...document.querySelectorAll('.cm-post .cm-qui .cm-nom')].map(b=>b.innerText).join(', ')),
  '| stories :',await p.evaluate(()=>[...document.querySelectorAll('.cm-story b')].map(b=>b.innerText).join(', ')),
  '| rail :',await p.evaluate(()=>[...document.querySelectorAll('.cm-fil-rail .cm-ligne .cm-nom')].map(b=>b.innerText).join(', ')));
await p.evaluate(()=>sfProfil('u3'));await p.waitForTimeout(1200);
L('profil privé vu :',await p.evaluate(()=>document.querySelector('.cm-pf-prive').innerText.replace(/\n+/g,' | ')+' · stats visibles='+!!document.querySelector('.cm-pf-4s')));
await p.screenshot({path:S+'shots/prive_autre.png'});
// 3. Le compte de Hichem passe en privé tout seul ; celui de l'autre admin, non
await p.evaluate(async()=>{currentUser.email='eyniss.bouzned@gmail.com';delete getUserData().social.prive;await socPublier()});
L('autre admin reste public :',await p.evaluate(()=>getUserData().social.prive===undefined&&adminAutorise()));
await p.evaluate(async()=>{currentUser.email='hichemgff@gmail.com';delete getUserData().social.prive;__db['public/moi']={pseudo:'TomJedusor',visible:true,stats:{pay:5000,jours:{'2026-09-01':{pay:5000,pnl:300}}},bio:'x'};await socPublier()});
await p.waitForTimeout(500);
L('admin :',await p.evaluate(()=>JSON.stringify({prive:getUserData().social.prive,pub:__db['public/moi'],jours:Object.keys(__db['partage/moi'].jours).length})));
console.log(errs.join('\n')||'NO ERRORS');await fin();
