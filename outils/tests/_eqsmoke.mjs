import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8494,W,H,false);
await empireGros(p);
await p.evaluate(()=>{switchView('dashboard')});await p.waitForTimeout(500);
await p.evaluate(()=>ouvrirRituel());await p.waitForTimeout(1500);
const h=await p.evaluate(()=>document.getElementById('eq').scrollHeight);
for(let y=0,i=0;y<h;y+=H-100,i++){await p.evaluate(y=>document.getElementById('eq').scrollTop=y,y);await p.waitForTimeout(150);await p.screenshot({path:S+'shots/eq_smoke_'+W+'_'+i+'.png'})}
console.log('hauteur',h);
console.log(errs.join('\n'));
await fin();
