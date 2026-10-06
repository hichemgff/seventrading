// Aucun menu déroulant natif : chaque <select> et chaque champ à suggestions ouvre la liste maison.
//   node menus.mjs
import {ouvrir,empireGros,S} from './base.mjs';
const {b,p,errs,fin}=await ouvrir(8378,1440,900,false);
const shot=async(n)=>p.screenshot({path:S+'shots/menus-'+n+'.png'});
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'hichemgff@gmail.com'};
  const d=getUserData();d.goals=d.goals||[];if(typeof appliquerAccesAdmin==='function')appliquerAccesAdmin()});
const bilan=()=>p.evaluate(()=>{
  const vis=e=>!!(e.offsetWidth||e.offsetHeight||e.getClientRects().length);
  const S=[...document.querySelectorAll('select')], L=[...document.querySelectorAll('input[list]')];
  return {selects:S.filter(vis).length,natifs:S.filter(s=>vis(s)&&!s.classList.contains('jd-sel')).map(s=>s.outerHTML.slice(0,80)),listesNatives:L.length};
});
const vues=['home','dashboard','goals','compta-global','compta-mensuel','stats','sim','payout','risk','calendar','empire','macro','commu','before30','comparateur','admin'];
let total=0, rate=[];
for(const v of vues){
  await p.evaluate(v=>{try{switchView(v)}catch(e){console.warn(e)}},v); await p.waitForTimeout(700);
  const r=await bilan(); total+=r.selects;
  if(r.natifs.length||r.listesNatives)rate.push(v+' : '+JSON.stringify(r));
  console.log(v.padEnd(15),r.selects+' menus',r.natifs.length?'· NATIFS '+r.natifs.length:'', r.listesNatives?'· listes natives '+r.listesNatives:'');
}
// Objectifs : un objectif par prop firm, pour voir ses menus
await p.evaluate(async()=>{switchView('goals');await addGoal('month');const g=getUserData().goals.slice(-1)[0];await editGoal(g.id,'source','passed')}); await p.waitForTimeout(600);
console.log('objectifs après ajout :',JSON.stringify(await bilan()));
await shot('0-objectifs');
// Un menu dessiné plus tard, n'importe où : pris en charge à son arrivée
console.log('menu ajouté plus tard :',await p.evaluate(async()=>{const d=document.createElement('div');d.innerHTML='<label>Test<select id="t-tard"><option>Un</option><option>Deux</option></select></label><input id="t-liste" list="propfirm-list">';
  document.querySelector('.view.active').prepend(d);await new Promise(r=>setTimeout(r,50));const s=document.getElementById('t-tard'),i=document.getElementById('t-liste');const ok=s.classList.contains('jd-sel')&&!i.hasAttribute('list');d.remove();return ok}));
// La souris : le mousedown natif est bloqué, notre liste s'ouvre, le choix déclenche « change »
const s=p.locator('.view.active select.jd-sel').first();
if(await s.count()){
  await s.scrollIntoViewIfNeeded();
  const avant=await s.evaluate(e=>{window.__chg=0;e.addEventListener('change',()=>window.__chg++);return e.value});
  const prevenu=await s.evaluate(e=>{const ev=new MouseEvent('mousedown',{bubbles:true,cancelable:true,button:0});e.dispatchEvent(ev);return ev.defaultPrevented});
  await p.waitForTimeout(200);
  console.log('mousedown natif bloqué :',prevenu,'· liste ouverte :',await p.locator('.jd-cf-pop').count());
  await shot('1-liste');
  await p.locator('.jd-cf-pop button:not(.on):not([disabled])').last().click(); await p.waitForTimeout(300);
  console.log('choix :',avant,'→',await p.evaluate(()=>document.querySelector('.view.active select.jd-sel').value),'· change ×',await p.evaluate(()=>__chg),'· liste fermée :',!(await p.locator('.jd-cf-pop').count()));
}
// Le clavier : flèche = option suivante, espace = la liste, Échap = ferme
await p.evaluate(()=>{switchView('goals')}); await p.waitForTimeout(400);
await p.locator('.view.active select.jd-sel').first().focus();
const v0=await p.evaluate(()=>document.activeElement.value);
await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100);
console.log('flèche haut :',v0,'→',await p.evaluate(()=>getUserData().goals.slice(-1)[0].source),'· liste :',await p.locator('.jd-cf-pop').count());
await p.locator('.view.active select.jd-sel').first().focus(); await p.keyboard.press(' '); await p.waitForTimeout(150);
console.log('espace → liste :',await p.locator('.jd-cf-pop').count(),'· focus dans la liste :',await p.evaluate(()=>!!document.activeElement.closest('.jd-cf-pop')));
await p.keyboard.press('Escape'); await p.waitForTimeout(100);
console.log('Échap → fermée :',!(await p.locator('.jd-cf-pop').count()),'· focus rendu :',await p.evaluate(()=>document.activeElement.tagName));
// L'assistant de création : la liste des prop firms avec logos
await p.evaluate(()=>{addAccount();wizState.size=50000;wizStep=1;renderWiz()}); await p.waitForTimeout(400);
await p.locator('#wiz-firm').click(); await p.waitForTimeout(250);
console.log('assistant :',await p.evaluate(()=>[...document.querySelectorAll('.jd-cf-pop button')].map(b=>(b.querySelector('img')?'🖼':'·')+b.textContent.replace('✓','')).join(' ')));
await shot('2-assistant');
await p.locator('.jd-cf-pop button:has-text("Lucid")').click(); await p.waitForTimeout(200);
console.log('assistant choisi :',await p.evaluate(()=>{const s=document.getElementById('wiz-firm');return s.value+' · logo affiché '+s.classList.contains('jd-sel-logo')}));
await shot('3-assistant-ferme');
await p.evaluate(()=>{document.querySelectorAll('.modal-overlay.active').forEach(m=>m.classList.remove('active'))});
// La comptabilité : les champs à suggestions
await p.evaluate(()=>{switchView('compta-global')}); await p.waitForTimeout(600);
const champ=p.locator('#view-compta-global input.jd-liste').first();
await champ.scrollIntoViewIfNeeded(); await champ.click(); await p.waitForTimeout(200);
console.log('suggestions au focus :',await p.locator('.jd-cf-pop button').count());
await champ.fill('trad'); await p.waitForTimeout(200);
console.log('« trad » :',await p.evaluate(()=>[...document.querySelectorAll('.jd-cf-pop button')].map(b=>(b.querySelector('img')?'🖼':'·')+b.textContent).join(' ')));
await shot('4-suggestions');
await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
console.log('pris :',await p.evaluate(()=>getUserData().accounting.expenses.find(r=>/trade/i.test(r.propfirm||''))?.propfirm||'—'),'· liste fermée :',!(await p.locator('.jd-cf-pop').count()));
// Au doigt : un téléphone, le select ne prend pas le geste, notre liste s'ouvre
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const q=await ctx.newPage(); const qerr=[]; q.on('pageerror',e=>qerr.push(e.message));
await q.route(/(cdnjs|jsdelivr|unpkg|fonts\.)/,r=>r.abort());
await q.goto('http://localhost:8378/'); await q.waitForTimeout(900);
await empireGros(q);
await q.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'t@e.fr'};addAccount();wizState.size=50000;wizStep=1;renderWiz()}); await q.waitForTimeout(500);
console.log('mobile pointer:coarse :',await q.evaluate(()=>matchMedia('(pointer:coarse)').matches));
await q.locator('#wiz-firm').tap({force:true}); await q.waitForTimeout(300);
console.log('mobile tap → liste :',await q.locator('.jd-cf-pop').count());
await q.screenshot({path:S+'shots/menus-5-mobile.png'});
await q.locator('.jd-cf-pop button:has-text("Apex")').tap(); await q.waitForTimeout(200);
console.log('mobile choisi :',await q.evaluate(()=>document.getElementById('wiz-firm').value));
console.log(rate.length?'MENUS NATIFS RESTANTS :\n'+rate.join('\n'):'aucun menu natif · '+total+' menus vus');
console.log('fenêtres natives :',natives);
console.log('erreurs :',errs.concat(qerr).length?errs.concat(qerr).join('\n'):'aucune');
await ctx.close(); await fin();
