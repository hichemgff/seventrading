import {ouvrir,empireGros,S} from './base.mjs';
const {p,errs,fin}=await ouvrir(8495,1440,900,false);
await empireGros(p);
await p.evaluate(()=>ouvrirRituel());await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{const e=document.querySelector('#eq .eq-j.sel');const cs=getComputedStyle(e);
 const out=[];for(const sh of document.styleSheets){try{for(const r of sh.cssRules){if(r.selectorText&&e.matches(r.selectorText)&&/box-shadow/.test(r.cssText))out.push(r.selectorText.slice(0,200)+' => '+r.style.boxShadow.slice(0,80)+(r.style.getPropertyPriority('box-shadow')?' !imp':''))}}catch(_){}}
 return cs.boxShadow+'\n'+out.join('\n')}));
await fin();
