// Les logos des prop firms partout : cartes, barre défilante, liste, menus de choix, comptabilité, stats.
//   node logos.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8377,W,H,false);
const shot=async(n,full)=>p.screenshot({path:S+'shots/logo-'+M+'-'+n+'.png',fullPage:!!full});
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'t@e.fr'};openPhase('challenge')});
await p.waitForTimeout(1200);
const compte=()=>p.evaluate(()=>({logos:document.querySelectorAll('.v7-firme.logo img').length,sigles:document.querySelectorAll('.v7-firme:not(.logo):not(.vide)').length,
  ticker:document.querySelectorAll('.v2-tk .v7-firme.logo').length}));
console.log('tableau de bord :',JSON.stringify(await compte()),await p.evaluate(()=>document.querySelectorAll('.account-card .v7-firme.logo').length+' logos sur les cartes'));
await shot('1-dashboard');
await p.evaluate(()=>{v7Vue('liste')}); await p.waitForTimeout(400);
console.log('vue liste :',JSON.stringify(await compte()));
await shot('2-liste'); await p.evaluate(()=>{v7Vue('cartes');openPhase('funded')}); await p.waitForTimeout(800); await shot('2b-finances');
// L'assistant de création : le menu des prop firms
await p.evaluate(()=>{addAccount()}); await p.waitForTimeout(400);
await p.evaluate(()=>{wizState.size=50000;wizStep=1;renderWiz()}); await p.waitForTimeout(400);
console.log('menu assistant :',await p.evaluate(()=>{const b=document.querySelector('#wiz-firm+button.jd-cf');return b?'bouton '+b.textContent.trim()+' · select caché '+(getComputedStyle(document.getElementById('wiz-firm')).display==='none'):'absent'}));
await p.click('#wiz-firm + button.jd-cf'); await p.waitForTimeout(300);
console.log('liste :',await p.evaluate(()=>[...document.querySelectorAll('#jd-cf-pop button')].map(b=>(b.querySelector('img')?'🖼':'·')+b.textContent).join(' ')));
await shot('3-menu-assistant');
await p.click('#jd-cf-pop button:has-text("Tradeify")'); await p.waitForTimeout(300);
console.log('choisi :',await p.evaluate(()=>document.getElementById('wiz-firm').value+' · bouton '+document.querySelector('#wiz-firm+button.jd-cf').textContent.trim()));
await p.keyboard.press('Escape'); await p.evaluate(()=>{document.querySelectorAll('.modal-overlay.active').forEach(m=>m.classList.remove('active'))});
// La fiche d'un compte : le réglage de prop firm
await p.evaluate(()=>{openModal(Object.keys(getUserData().accounts)[0])}); await p.waitForTimeout(600);
console.log('réglage fiche :',await p.evaluate(()=>{const b=document.querySelector('#modal-propfirm+button.jd-cf');return b?b.textContent.trim():'absent'}));
await p.evaluate(()=>{document.querySelectorAll('.modal-overlay.active').forEach(m=>m.classList.remove('active'));if(typeof closeModal==='function')try{closeModal()}catch(e){}});
for(const v of ['compta-global','stats','objectifs']){
  await p.evaluate(v=>{try{switchView(v)}catch(e){}},v); await p.waitForTimeout(700);
  console.log(v+' :',await p.evaluate(()=>document.querySelectorAll('.view.active .jd-flogo img, .view.active .v7-firme.logo').length+' logos'));
  await p.evaluate(()=>{const e=document.querySelector('.view.active .jd-flogo img');if(e)e.scrollIntoView({block:'center'})}); await p.waitForTimeout(300);
  await shot('4-'+v);
}
console.log('fenêtres natives :',natives);
console.log('erreurs :',errs.length?errs.join('\n'):'aucune');
await fin();
