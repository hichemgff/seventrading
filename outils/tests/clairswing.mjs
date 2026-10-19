// Le mode clair sur le mode Swing et les pages venues avec lui : node clairswing.mjs [W H]
// Le cockpit Swing, Mes comptes et la fiche d'un compte en Swing, une feuille de position, la Discipline en Swing, le
// comparateur en mode swing, la Communauté (le Fil, Explorer), Mon profil (le mode, la synchro Tradovate), et les sections
// passées en Swing avec main (Statistiques, Calendrier, Objectifs, comptabilité, coffre-fort, Empire, Cycles, Mode Trading ;
// le trader de démonstration enrichi de swdemo2.mjs) : en clair, chaque
// texte visible se lit sur le fond qu'on voit derrière lui et aucun bloc n'est resté noir (clairaudit.mjs, le contrôle de
// clair.mjs). Le trader de démonstration et les relevés réels du mode Swing (swdemo.mjs).
process.env.JD_CLAIR='1';
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,REL,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {AUDIT} from './clairaudit.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
let ko=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){ko++;process.exitCode=1}};
const {p,errs,fin}=await ouvrir(8975+(W%7),W,H,false);
const pause=ms=>p.waitForTimeout(ms);
const geler=()=>p.evaluate(()=>{document.querySelectorAll('.cpx-rv,.jd-rv,.dsc-rv,.obj-pl,.cpd').forEach(e=>e.classList.add('vu','fini'));
  document.getAnimations().forEach(a=>{try{const t=a.effect.getComputedTiming();if(t.iterations===Infinity){a.currentTime=0;a.pause()}else a.finish()}catch(e){}})});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
await p.evaluate(rel=>{window.__REL=rel},REL);
ok(await p.evaluate(()=>jdClair()),'le site est en clair');
await p.evaluate(()=>{switchView('home');jdModeChoisir('swing',{sans:1})});await pause(1500);
ok(await p.evaluate(()=>document.documentElement.classList.contains('jd-swing')),'le mode Swing est posé');
const VUES=[
  ['cockpit',()=>{switchView('home')}],
  ['comptes',()=>{openPhase('challenge')}],
  ['fiche',()=>{openPhase('challenge');openAccountPage('APX-1-C')}],
  ['position',()=>{switchView('home');swPosOuvrir()}],
  ['discipline',()=>{switchView('risk')}],
  ['comparateur',()=>{switchView('comparateur');cpf.vue='liste';renderComparateur()}],
  ['communaute',()=>{switchView('commu')}],
  ['profil',()=>{openSettings()}],
  ['stats',()=>{switchView('stats')}],
  ['calendrier',()=>{switchView('calendar')}],
  ['objectifs',()=>{switchView('goals')}],
  ['compta',()=>{switchView('compta-global')}],
  ['coffre',()=>{switchView('payout')}],
  ['empire',()=>{switchView('empire')}],
  ['cycles',()=>{switchView('sim')}],
  ['trading',()=>{switchView('home');mtOuvrir()}],
];
const R={};
for(const [nom,f] of VUES){
  await p.evaluate(()=>{try{closeSettings()}catch(e){}try{swfFermer(true)}catch(e){}scrollTo(0,0)});
  await p.keyboard.press('Escape');
  await p.evaluate(`(${f.toString()})()`);
  await pause(1600);await geler();
  const res={texte:[],sombre:[]};
  for(const y of [0,1,2]){
    await p.evaluate(y=>{const f=document.querySelector('#sw-f');const el=f&&f.offsetParent!==null?[...f.querySelectorAll('*')].find(x=>x.scrollHeight>x.clientHeight+20&&/auto|scroll/.test(getComputedStyle(x).overflowY)):null;
      if(el)el.scrollTop=y*el.clientHeight*.8;else scrollTo(0,y*innerHeight*.8)},y);
    await pause(250);await geler();const o=await p.evaluate(AUDIT);res.texte.push(...o.texte);res.sombre.push(...o.sombre);
    if(y===0)await p.screenshot({path:S+'shots/clairswing_'+nom+'_'+W+'.png'});
  }
  R[nom]={texte:[...new Set(res.texte)],sombre:[...new Set(res.sombre)]};
  ok(!R[nom].texte.length,'en clair, '+nom+' : tous les textes se lisent'+(R[nom].texte.length?' — '+R[nom].texte.length+' : '+R[nom].texte.slice(0,4).join(' | '):''));
  ok(!R[nom].sombre.length,'en clair, '+nom+' : aucun bloc resté noir'+(R[nom].sombre.length?' — '+R[nom].sombre.slice(0,4).join(' | '):''));
}
fs.writeFileSync(S+'shots/clairswing_'+W+'.json',JSON.stringify(R,null,1));
ok(!errs.length,'aucune erreur'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));
await fin();
console.log(ko?ko+' ÉCHEC(S)':'TOUT EST OK');
