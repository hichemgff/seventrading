// Les téléphones et les tablettes (21 décembre 2026 : « adapte la version mobile et tablette… TU NE TOUCHES PAS À LA
// VERSION WEB ») : au doigt (JD_MOBILE=1), la page se sait tactile, un appui long montre la bulle d'aide, la plaque
// Synchro Tradovate ne s'ouvre pas d'office pour une extension qui ne s'installe pas sur un téléphone, Ma stratégie
// passe au-dessus de la barre de la Communauté. À la souris (sans JD_MOBILE), rien de tout cela.
//   JD_TVX_TOUS=1 JD_MOBILE=1 node tactile.mjs 390 844      puis      JD_TVX_TOUS=1 node tactile.mjs 1440 900
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||390),H=+(process.argv[3]||844),DOIGT=process.env.JD_MOBILE==='1';
const {p,errs,fin}=await ouvrir(9650,W,H,false);
await empireGros(p);
let ok=0,ko=0;const v=(c,m)=>{if(c){ok++}else{ko++;console.log('✗ '+m)}};
const tact=await p.evaluate(()=>document.documentElement.classList.contains('jd-tactile'));
v(tact===DOIGT,'la page se sait tactile : '+tact);
const meta=await p.evaluate(()=>document.querySelector('meta[name=viewport]').content);
v(/maximum-scale=1/.test(meta),'la méta viewport empêche le zoom forcé des champs : '+meta);
// La plaque Synchro Tradovate (ouverte à tous, sans extension)
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'moi',email:'hichemgff@gmail.com'};tvxDemarrer();try{localStorage.removeItem('jd-tsc-ouv')}catch(e){}openPhase('challenge')});
await p.waitForTimeout(900);
const tsc=await p.evaluate(()=>{const b=document.getElementById('tsc');return b?b.classList.contains('ouvert'):null});
if(tsc!==null)v(tsc===!DOIGT,'plaque Synchro Tradovate '+(DOIGT?'repliée au doigt':'dépliée à la souris')+' : ouvert='+tsc);
else console.log('(plaque Synchro Tradovate absente)');
// Un appui long sur un élément à bulle
if(DOIGT){
  await p.evaluate(()=>{switchView('dashboard');const e=document.createElement('button');e.id='t-tip';e.setAttribute('data-tip','Bulle de test');e.textContent='?';e.style.cssText='position:fixed;left:120px;top:300px;width:60px;height:44px;z-index:99999';e.onclick=()=>{window.__clic=(window.__clic||0)+1};document.body.appendChild(e)});
  const ts=async(type,x,y)=>p.evaluate(([type,x,y])=>{const t=document.getElementById('t-tip');const tc=new Touch({identifier:1,target:t,clientX:x,clientY:y});
    t.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[tc],targetTouches:type==='touchend'?[]:[tc],changedTouches:[tc]}))},[type,x,y]);
  await ts('touchstart',150,320);await p.waitForTimeout(200);
  v(!(await p.evaluate(()=>!!document.querySelector('.jd-tip-doigt.on'))),'pas de bulle avant 0,45 s');
  await p.waitForFunction(()=>!!document.querySelector('.jd-tip-doigt.on'),null,{timeout:3000}).catch(()=>{});
  const bul=await p.evaluate(()=>{const b=document.querySelector('.jd-tip-doigt.on');if(!b)return null;const r=b.getBoundingClientRect();return {t:b.textContent,bas:r.bottom,g:r.left,d:r.right}});
  v(bul&&bul.t==='Bulle de test','la bulle paraît à l\'appui long : '+JSON.stringify(bul));
  v(bul&&bul.bas<=300&&bul.g>=8&&bul.d<=W-8,'au-dessus du doigt, dans l\'écran');
  await ts('touchend',150,320);await p.evaluate(()=>document.getElementById('t-tip').click());
  v(!(await p.evaluate(()=>window.__clic)),'le clic qui suit l\'appui long ne déclenche pas le bouton');
  await p.waitForTimeout(1800);
  v(!(await p.evaluate(()=>!!document.querySelector('.jd-tip-doigt.on'))),'la bulle s\'efface après le lever du doigt');
  await ts('touchstart',150,320);await p.waitForTimeout(100);await ts('touchend',150,320);await p.evaluate(()=>document.getElementById('t-tip').click());
  v(await p.evaluate(()=>window.__clic===1),'un toucher bref garde son clic');
  // Ma stratégie depuis la Communauté : rien de la Communauté par-dessus son pied
  await p.evaluate(()=>{switchView('commu');try{sfProfil(sfMoi())}catch(e){}});await p.waitForTimeout(800);
  await p.evaluate(()=>{document.documentElement.classList.add('eq-actif')});
  v(await p.evaluate(()=>{const t=document.querySelector('.cm-tabs');return !t||getComputedStyle(t).visibility==='hidden'}),'la barre de la Communauté se retire sous Ma stratégie');
}else{
  v(!(await p.evaluate(()=>!!document.querySelector('.jd-tip-doigt'))),'aucune bulle « au doigt » à la souris');
}
console.log(ok+' OK, '+ko+' échec(s)');
const E=errs.filter(e=>!/setDoc|fbFns/.test(e));console.log(E.length?E.slice(0,4).join('\n'):'NO ERRORS');
await fin();
