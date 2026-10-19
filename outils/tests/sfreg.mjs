import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const {p,errs,fin}=await ouvrir(8763,1440,900,false);
await empireGros(p);await communaute(p);
const L=(...a)=>console.log(...a);
const recharger=async()=>{await p.evaluate(()=>{soc.posts=null;soc.public=null;soc.partage=null;soc.privs=null;renderCommu()});await p.waitForTimeout(1800)};
await p.evaluate(()=>{Object.assign(__db['public/u3'],{ville:'Lyon, France',tags:['Scalping','NQ']});switchView('commu')});
await recharger();
// 1. Moi : hors de Comparer, story sans montants
await p.evaluate(()=>{sfProfil(sfMoi())});await p.waitForTimeout(900);
await p.evaluate(()=>spEditer());await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/reg_edit.png'});
await p.click('label.cm-sw:has(#sp-cmp)');await p.click('.cm-e-seg button[data-v=masque]');
await p.click('.cm-sheet-pied .cm-dore');await p.waitForTimeout(1000);
L('1. partage/moi :',await p.evaluate(()=>{const d=__db['partage/moi'];const j=Object.values(d.jours)[0]||[];return JSON.stringify({cmp:d.cmp,story:d.story,exemple:j[0]})}));
await p.evaluate(()=>{const d=getUserData();d.social.story='non';return socPublier()});await p.waitForTimeout(300);
L('2. story non :',await p.evaluate(()=>Object.keys(__db['partage/moi'].jours).length+' jours publiés'));
// 3. Les autres
await p.evaluate(()=>{__db['partage/u2'].cmp=false;__db['partage/u4'].story='masque';__db['partage/u5'].story='non';socOnglet('fil')});
await recharger();
L('3. stories :',await p.evaluate(()=>[...document.querySelectorAll('.cm-story')].map(b=>b.innerText.replace(/\n/g,' ')).join(' | ')));
const iLea=await p.evaluate(()=>sf.stories.findIndex(x=>x.pseudo==='LeaScalp'));
await p.evaluate(i=>sfStoryOuvrir(i),iLea);await p.waitForTimeout(1500);
L('   story masquée :',await p.evaluate(()=>document.querySelector('.cm-sv-corps').innerText.replace(/\n+/g,' | ').slice(0,200)));
await p.screenshot({path:S+'shots/reg_story.png'});
await p.keyboard.press('Escape');
await p.evaluate(()=>socOnglet('comparer'));await p.waitForTimeout(1500);
L('   comparer :',await p.evaluate(()=>[...document.querySelectorAll('.soc-vue-h b')].map(b=>b.innerText).filter((v,i,a)=>a.indexOf(v)===i).join(', ')),
  '| bandeau :',await p.evaluate(()=>!!document.getElementById('soc-cmp')+'/'+(document.getElementById('soc-story')||{}).value));
// 4. Recherche (en plein écran, elle vit dans le panneau de la loupe de la barre de la Communauté)
await p.evaluate(()=>{if(typeof CMX!=='undefined'&&CMX.on&&CMX.ouvert!=='rech')cmxPanneau('rech')});await p.waitForTimeout(300);
await p.click('#sf-q');await p.waitForTimeout(400);
L('4. suggestions :',await p.evaluate(()=>[...document.querySelectorAll('.cm-res-l b')].map(b=>b.innerText).join(', ')));
await p.fill('#sf-q','sni');await p.waitForTimeout(200);
L('   « sni » :',await p.evaluate(()=>[...document.querySelectorAll('.cm-res-l')].map(b=>b.innerText.replace(/\n/g,' ')).join(' | ')));
await p.fill('#sf-q','lyon');await p.waitForTimeout(200);
L('   « lyon » :',await p.evaluate(()=>[...document.querySelectorAll('.cm-res-l b')].map(b=>b.innerText).join(', ')));
await p.fill('#sf-q','zzz');await p.waitForTimeout(200);
L('   « zzz » :',await p.evaluate(()=>document.querySelector('#sf-res').innerText));
await p.fill('#sf-q','a');await p.waitForTimeout(200);
await p.screenshot({path:S+'shots/reg_search.png'});
await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(900);
L('   entrée :',await p.evaluate(()=>soc.onglet+' / '+(document.querySelector('.cm-pf-qui h2')||{}).innerText));
console.log(errs.join('\n')||'NO ERRORS');await fin();
