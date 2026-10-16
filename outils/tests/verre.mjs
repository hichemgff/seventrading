// Verre liquide : cases à cocher, calendrier, mois et horloge maison (aucune fenêtre du navigateur).
//   node verre.mjs
import {ouvrir,empireGros,S} from './base.mjs';
const {b,p,errs,fin}=await ouvrir(8379,1440,900,false);
const shot=async(n)=>p.screenshot({path:S+'shots/verre-'+n+'.png'});
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'t@e.fr'};switchView('compta-global');cpVue('j')}); await p.waitForTimeout(800);
// La feuille « Modifier » d'une dépense du journal : ses champs (date, firme, compte, prix)
await p.evaluate(()=>document.querySelector('#cp-j-g .cpj-r[data-t=exp]').click()); await p.waitForTimeout(400);
// Les cases à cocher (le journal n'en a plus : on en pose une dans la feuille pour vérifier l'habit)
await p.evaluate(()=>{const t=document.querySelector('.cpj-f .cpj-li-v');const c=document.createElement('input');c.type='checkbox';t.prepend(c)});
console.log('cases :',await p.evaluate(()=>{const c=document.querySelector('#view-compta-global input[type=checkbox]');const s=getComputedStyle(c);
  return {n:document.querySelectorAll('input[type=checkbox]').length,app:s.appearance,rayon:s.borderRadius,taille:s.width+'×'+s.height,ombre:s.boxShadow.slice(0,40)}}));
const ck=p.locator('#view-compta-global input[type=checkbox]').first();
await ck.scrollIntoViewIfNeeded(); await ck.click(); await p.waitForTimeout(400);
await ck.evaluate(e=>e.closest('.cpj-li').scrollIntoView({block:'center'})); await p.waitForTimeout(200);
await shot('1-cases');
// Le calendrier
const d=p.locator('.cpj-f input[type=date]').first();
await d.scrollIntoViewIfNeeded(); const v0=await d.inputValue();
const prevenu=await d.evaluate(e=>{const ev=new MouseEvent('mousedown',{bubbles:true,cancelable:true,button:0});e.dispatchEvent(ev);return ev.defaultPrevented});
await p.waitForTimeout(250);
console.log('date : mousedown natif bloqué',prevenu,'· calendrier',await p.locator('.jd-cal').count(),'·',await p.evaluate(()=>document.querySelector('.jd-cal-h b')?.textContent));
await p.keyboard.press('Escape'); await d.click(); await p.waitForTimeout(250);
await shot('2-calendrier');
await p.locator('.jd-cal-g button:not(.hors):not(.on)').nth(9).click(); await p.waitForTimeout(400);
const vch=await p.evaluate(()=>document.querySelector('.cpj-f input[type=date]').value);
await p.click('.cpj-f .cpj-ok'); await p.waitForTimeout(400);
console.log('date choisie :',v0,'→',vch,'· enregistrée :',await p.evaluate(v=>!!getUserData().accounting.expenses.find(r=>r.date===v),vch),'· fermé',!(await p.locator('.jd-cal').count()));
// Le clavier : Espace ouvre, flèches, Entrée choisit
const d2=p.locator('.cpj-f input[type=date]').first();
await d2.focus(); await p.keyboard.press(' '); await p.waitForTimeout(150);
const f0=await p.evaluate(()=>document.activeElement.dataset.v);
await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown');
const f1=await p.evaluate(()=>document.activeElement.dataset.v);
await p.keyboard.press('Enter'); await p.waitForTimeout(300);
await p.click('.cpj-f .cpj-ok'); await p.waitForTimeout(400);
console.log('clavier :',f0,'→',f1,'· enregistrée',await p.evaluate(v=>getUserData().accounting.expenses.some(r=>r.date===v),f1));
await p.evaluate(()=>cpjFermer(true));
// Le mois (objectifs)
await p.evaluate(()=>{switchView('goals');if(typeof objMode==='function')objMode('month')}); await p.waitForTimeout(1800);
const m=p.locator('#gl-month-pick');
if(await m.count()&&await m.isVisible()){await m.click(); await p.waitForTimeout(250);
  console.log('mois :',await p.evaluate(()=>[...document.querySelectorAll('.jd-cal-ms button')].map(b=>b.textContent).join(' ')));
  await shot('3-mois');
  await p.locator('.jd-cal-ms button').nth(2).click(); await p.waitForTimeout(300);
  console.log('mois choisi :',await m.inputValue());}
// L'horloge
await p.evaluate(()=>{const i=document.createElement('input');i.type='time';i.id='t-h';i.value='09:30';i.style.cssText='position:fixed;left:400px;top:300px;z-index:5;width:140px;height:36px';document.body.appendChild(i);window.__h=0;i.addEventListener('change',()=>__h++)});
await p.waitForTimeout(100); await p.locator('#t-h').click(); await p.waitForTimeout(250);
await shot('4-horloge');
await p.locator('.jd-hr-l[data-col=h] button[data-h="14"]').click(); await p.locator('.jd-hr-l[data-col=m] button[data-m="45"]').click(); await p.waitForTimeout(200);
console.log('heure :',await p.evaluate(()=>document.getElementById('t-h').value+' · change ×'+__h),'· fermé',!(await p.locator('.jd-cal').count()));
// Au doigt
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const q=await ctx.newPage(); await q.route(/(cdnjs|jsdelivr|unpkg|fonts\.)/,r=>r.abort());
await q.goto('http://localhost:'+(8379+(Number(process.env.JD_PORT)||0)+(Number(process.env.JD_PORT_DECALE)||0))+'/'); await q.waitForTimeout(800); await empireGros(q);
await q.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'t@e.fr'};switchView('compta-global');cpVue('j')}); await q.waitForTimeout(800);
await q.evaluate(()=>document.querySelector('#cp-j-g .cpj-r[data-t=exp]').click()); await q.waitForTimeout(500);
const qd=q.locator('.cpj-f input[type=date]').first(); await qd.scrollIntoViewIfNeeded();
await qd.tap({force:true}); await q.waitForTimeout(300);
console.log('mobile : calendrier',await q.locator('.jd-cal').count());
await q.screenshot({path:S+'shots/verre-5-mobile.png'});
console.log('fenêtres natives :',natives);
console.log('erreurs :',errs.length?errs.join('\n'):'aucune');
await ctx.close(); await fin();
