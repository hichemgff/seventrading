import {ouvrir,empireGros,S} from './base.mjs';
const {p,errs,fin}=await ouvrir(8781,1440,900,false);
await empireGros(p);
await p.evaluate(async()=>{
  window.saveUserData=async d=>{userDataCache=d};
  switchView('sim');
  for(let i=0;i<4;i++)await simCycleAjouter();
});
await p.waitForTimeout(500);
const noms=()=>p.evaluate(()=>[...document.querySelectorAll('.cyc-tabs .cyc-t b')].map(b=>b.innerText).join(' | '));
const actif=()=>p.evaluate(()=>getUserData().cycles.actif);
console.log('avant :',await noms());
const a0=await actif();
// Glisser la 1re pastille après la 3e, à la souris.
await (await p.$('.cyc-bar')).scrollIntoViewIfNeeded();await p.evaluate(()=>document.querySelector('.cyc-tabs .cyc-t').focus());await p.waitForTimeout(200);
const bs=await p.$$('.cyc-tabs .cyc-t');
const r0=await bs[0].boundingBox(), r2=await bs[2].boundingBox();
await p.mouse.move(r0.x+r0.width/2,r0.y+r0.height/2);await p.mouse.down();
for(let k=1;k<=15;k++){await p.mouse.move(r0.x+r0.width/2+(r2.x+r2.width*0.8-r0.x-r0.width/2)*k/15,r0.y+r0.height/2+2);await p.waitForTimeout(16)}
await p.waitForTimeout(120);
const e=await p.$('.cyc-bar');await e.scrollIntoViewIfNeeded();
await p.screenshot({path:S+'shots/cyc_drag.png',clip:{x:300,y:(await e.boundingBox()).y-20,width:1140,height:130}});
await p.mouse.up();await p.waitForTimeout(500);
console.log('après souris :',await noms(),'| actif inchangé :',a0===await actif());
console.log('sauvé :',await p.evaluate(()=>getUserData().cycles.liste.map(c=>c.nom).join(' | ')));
// Un simple clic sélectionne toujours.
const b3=(await p.$$('.cyc-tabs .cyc-t'))[3];await b3.click();await p.waitForTimeout(300);
console.log('clic simple → actif :',await p.evaluate(()=>{const d=getUserData();return d.cycles.liste.find(c=>c.id===d.cycles.actif).nom}));
// Clavier
await p.evaluate(()=>document.querySelector('.cyc-tabs .cyc-t.on').focus());
await p.keyboard.press('Alt+ArrowLeft');await p.waitForTimeout(300);
console.log('Alt+← :',await noms(),'| focus :',await p.evaluate(()=>document.activeElement.innerText.split('\n')[0]));
// Beaucoup de cycles : « + Cycle » reste à droite de Renommer.
await p.evaluate(async()=>{for(let i=0;i<5;i++)await simCycleAjouter()});await p.waitForTimeout(400);
console.log('ordre barre :',await p.evaluate(()=>[...document.querySelectorAll('.cyc-act button')].map(b=>b.innerText).join(' | ')),
  '| + Cycle dans les pastilles :',await p.evaluate(()=>!!document.querySelector('.cyc-tabs .cyc-add')));
const bar=await p.$('.cyc-bar');await bar.scrollIntoViewIfNeeded();const bb=await bar.boundingBox();
await p.screenshot({path:S+'shots/cyc_bar.png',clip:{x:bb.x-10,y:bb.y-10,width:Math.min(1140,bb.width+20),height:bb.height+20}});
console.log(errs.join('\n')||'NO ERRORS');await fin();
