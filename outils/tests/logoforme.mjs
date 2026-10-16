// Aucun logo de prop firm étiré : partout où .jd-flogo apparaît, il reste à peu près carré.
import {ouvrir,empireGros} from './base.mjs';
const {p,errs,fin}=await ouvrir(8457,+(process.argv[2]||1440),+(process.argv[3]||900),false);
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
// Les entrées animées (les certificats de la vitrine du coffre arrivent en se retournant, en cascade)
// sont menées à leur fin : c'est le logo au repos qui se mesure, pas un logo à mi-rotation.
const verif=async(nom)=>{await p.waitForTimeout(700);await p.evaluate(()=>document.getAnimations().forEach(a=>{try{if(a.effect&&a.effect.getComputedTiming().iterations!==Infinity)a.finish()}catch(e){}}));const r=await p.evaluate(()=>[...document.querySelectorAll('.jd-flogo')].filter(l=>{const b=l.getBoundingClientRect();return b.width>0&&b.height>0&&(b.width>b.height*1.25||b.height>b.width*1.25)}).map(l=>{const b=l.getBoundingClientRect();return (l.parentElement.className||l.parentElement.tagName)+' '+Math.round(b.width)+'×'+Math.round(b.height)}));ok(!r.length,nom+(r.length?' : '+r.slice(0,4).join(' ; '):''));};
for(const v of ['dashboard','compta-global','compta-mensuel','stats','sim','comparateur','calendar','payout','empire']){await p.evaluate(v=>switchView(v),v);await verif('vue '+v)}
await p.evaluate(()=>{switchView('calendar');const b=document.querySelector('#kal .kal-j.pos');b&&b.click()});await verif('panneau du jour');
await p.evaluate(()=>{kalFermer();document.querySelector('#kal .kal-cpt-b').click()});await verif('liste des comptes du calendrier');
await p.keyboard.press('Escape');
await p.evaluate(()=>{switchView('compta-global');cpaOuvrir('rapide','g','pay');const F=cpaFirmes().find(f=>/apex/i.test(f.nom));cpaPFirme(F.id)});await verif('centre d\'ajout (payouts)');
await p.evaluate(()=>{cpaFermer(true);cpaOuvrir('comptes','g','dep')});await verif('centre d\'ajout (depuis mes comptes)');
await p.evaluate(()=>{cpaFermer(true);cpVue('j')});await verif('le journal');
await p.evaluate(()=>{cpOnglet('g','dep');const b=document.querySelector('#cp-j-g .cpj-r[data-t=exp]');b&&b.click()});await verif('la feuille « Modifier »');
await p.evaluate(()=>{cpjFermer(true);const s=document.querySelector('#cp-j-g .cpj-r[data-t=exp] .cpj-st.vide');s&&s.closest('.cpj-r').click()});await p.waitForTimeout(300);
await p.evaluate(()=>{const b=document.querySelector('.cpj-f .cp-stp');b&&b.click()});await verif('menu du statut');
await p.evaluate(()=>{document.querySelector('#cp-j-g .cpj-fb').click()});await verif('menu des firmes du journal');
await p.evaluate(()=>{const m=document.getElementById('cp-stm');m&&m.remove();cpjFermer(true);cpbOuvrir()});await verif('bilan');
console.log('erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
