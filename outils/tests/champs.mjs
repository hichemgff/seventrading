// Les champs au style d'Apple (bugs signalés le 14 octobre 2026, captures à l'appui) :
//   - une recherche en capsule : le champ qu'elle contient reste transparent (un rectangle gris derrière « Une firme,
//     une formule… » dans le comparateur) et prend toute la capsule ;
//   - une liste de choix à logo (la prop firm de la fiche) garde la place du logo (le « T » de TPT passait sur le texte) ;
//   - une page de calendrier d'une liste est à 16 px au moins du bord (le journal des séances était à 13 px) ;
//   - la précision d'une règle de la fiche, éditée, n'est pas une case sur toute la ligne avec un anneau.
//   node champs.mjs [1440 900]   (et 390 844)
import {ouvrir,empireGros} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8501+W%13,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
const SCAN=()=>{
  // les animations d'arrivée finies (une ligne qui glisse encore fausserait les marges)
  document.getAnimations().forEach(a=>{try{const t=a.effect&&a.effect.getTiming();if(t&&t.iterations!==Infinity)a.finish()}catch(e){}});
  const al=c=>{const m=/rgba?\(([^)]+)\)/.exec(c||'');if(!m)return 0;const v=m[1].split(',').map(Number);return v.length>3?v[3]:1};
  const vis=e=>{const r=e.getBoundingClientRect();if(r.width<4||r.height<4)return false;const c=getComputedStyle(e);return c.visibility!=='hidden'&&+c.opacity>0};
  const out=[];
  // un champ rempli dans une capsule remplie qui porte aussi une icône
  document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden])').forEach(i=>{
    if(!vis(i))return;if(!(al(getComputedStyle(i).backgroundColor)>0))return;
    const a=i.parentElement;if(!a||!(al(getComputedStyle(a).backgroundColor)>0))return;
    if(a.getBoundingClientRect().width-i.getBoundingClientRect().width<14)return;
    if(!a.querySelector(':scope>svg,:scope>span,:scope>i'))return;
    out.push('champ grisé dans une capsule : « '+(i.placeholder||i.id||'?')+' » (.'+String(a.className).slice(0,40)+')');
  });
  // une liste de choix à logo sans la place du logo
  document.querySelectorAll('select.jd-sel-logo').forEach(s=>{if(!vis(s))return;const pl=parseFloat(getComputedStyle(s).paddingLeft);
    if(pl<32)out.push('logo sur le texte : #'+(s.id||'?')+' (padding-left '+pl+' px)')});
  // une page de calendrier à moins de 12 px du bord de sa plaque (les petites cartes de l'accueil en ont 12)
  document.querySelectorAll('.ap-date').forEach(e=>{if(!vis(e))return;
    let a=e.parentElement;while(a&&a!==document.body){const c=getComputedStyle(a);if(al(c.backgroundColor)>.02||c.backgroundImage!=='none'||parseFloat(c.borderLeftWidth)>0)break;a=a.parentElement}
    if(!a||a===document.body)return;const g=Math.round(e.getBoundingClientRect().left-a.getBoundingClientRect().left);
    if(g<12)out.push('page de calendrier à '+g+' px du bord : '+e.textContent.replace(/\s+/g,' ').trim()+' (.'+String(a.className).slice(0,40)+')')});
  return [...new Set(out)];
};
const tout=async()=>{await p.evaluate(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}window.scrollTo(0,0)});await p.waitForTimeout(300)};
const etapes=[
  ['l’accueil',()=>switchView('home')],['les challenges',()=>{switchView('dashboard');openPhase('challenge')}],['les financés',()=>{switchView('dashboard');openPhase('funded')}],
  ['le comparateur',()=>switchView('comparateur')],['la Communauté',()=>switchView('commu')],['le dictionnaire',()=>switchView('dico')],
  ['la comptabilité',()=>switchView('compta-global')],['mois par mois',()=>switchView('compta-mensuel')],['le calendrier',()=>switchView('calendar')],
  ['les cycles',()=>switchView('sim')],['les statistiques',()=>switchView('stats')],['la Discipline',()=>switchView('risk')],['les objectifs',()=>switchView('goals')],
  ['le coffre-fort',()=>switchView('payout')],['l’Empire',()=>switchView('empire')],
  ['la fiche d’un challenge',()=>{switchView('dashboard');openPhase('challenge');const D=getUserData().accounts;openAccountPage(Object.keys(D).find(k=>D[k].phase==='challenge'))}],
  ['la fiche d’un financé',()=>{switchView('dashboard');openPhase('funded');const D=getUserData().accounts;openAccountPage(Object.keys(D).find(k=>D[k].phase==='funded'&&D[k].state!=='blown'))}],
  ['l’assistant d’ajout',()=>{switchView('dashboard');openPhase('challenge');addAccount()}],
  ['le centre d’ajout',()=>{document.querySelectorAll('.modal-overlay').forEach(o=>o.classList.remove('show','open','active'));switchView('compta-global');cpaOuvrir('rapide')}],
];
for(const [nom,f] of etapes){
  await p.evaluate(`(${f.toString()})()`);await p.waitForTimeout(900);await tout();
  const R=await p.evaluate(SCAN);
  ok(!R.length,nom+(R.length?' : '+R.join(' · '):' : champs, listes de choix et pages de calendrier en place'));
}
// La fiche d'un financé TPT, comme sur les captures : la recherche du comparateur, la liste de choix, le journal, une règle
await p.evaluate(()=>{
  document.querySelectorAll('.cpa-ov,#cpa').forEach(o=>o.remove&&o.classList.contains('cpa-ov')&&o.remove());
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  const dates=[];for(let k=12;k>=1;k--){const d=j(k);const w=new Date(d+'T12:00:00').getDay();if(w===0||w===6)continue;dates.push(d)}
  const day=(d,i)=>Object.assign(emptyDay(),{date:d,pl:[120,-80,240,60,-30,310,90,-150][i%8],status:'validated',validated:true,score:[7,5,8][i%3]});
  const D=getUserData();
  D.accounts['TPT-77-F']={propFirm:'Take Profit Trader',size:25000,phase:'funded',state:'active',displayName:'TPT 1',createdAt:dates[0],
    rules:[{label:'CONSTANCE',value:'50 %',desc:'part max d\'une séance dans le profit'}],
    challenge:{target:3000,days:[]},funded:{target:300,days:dates.map(day),retraits:[{id:'r1',date:dates[3],montant:987}]}};
  switchView('dashboard');openPhase('funded');openAccountPage('TPT-77-F');window.scrollTo(0,0);
});
await p.waitForTimeout(1300);await tout();
const sel=await p.evaluate(()=>{const s=document.getElementById('modal-propfirm');return s?{logo:s.classList.contains('jd-sel-logo'),pl:parseFloat(getComputedStyle(s).paddingLeft)}:null});
ok(sel&&sel.logo&&sel.pl>=34,'fiche : la liste de choix de la firme laisse la place au logo ('+JSON.stringify(sel)+')');
await p.evaluate(()=>document.querySelector('#modal-days .ap-date:last-of-type, #modal-days .ap-date').scrollIntoView({block:'center'}));await p.waitForTimeout(1600);
const jr=await p.evaluate(()=>{const L=document.getElementById('modal-days');return [...L.querySelectorAll('.ap-date')].map(e=>Math.round(e.getBoundingClientRect().left-L.getBoundingClientRect().left))});
ok(jr.length&&jr.every(g=>g>=16),'fiche : les pages de calendrier du journal sont à 16 px au moins du bord ('+[...new Set(jr)].join(', ')+' px)');
const desc=p.locator('#account-page-host .acc-rule-desc').first();
await desc.evaluate(e=>e.scrollIntoView({block:'center'}));await desc.click();await p.waitForTimeout(150);
const rg=await desc.evaluate(e=>{const c=getComputedStyle(e),row=e.closest('.acc-rule').getBoundingClientRect(),r=e.getBoundingClientRect();
  const R=document.createRange();R.selectNodeContents(e);const t=R.getBoundingClientRect();
  return {w:Math.round(r.width),texte:Math.round(t.width),row:Math.round(row.width),ombre:c.boxShadow,contour:c.outlineStyle==='none'?'none':c.outlineStyle+' '+c.outlineWidth,focus:document.activeElement===e}});
ok(rg.focus&&rg.w<=rg.texte+16&&rg.w<rg.row-40&&rg.ombre==='none'&&rg.contour==='none','fiche : la précision d’une règle, éditée, épouse son texte, sans anneau ('+JSON.stringify(rg)+')');
await p.keyboard.press('Tab');
// La recherche du comparateur : un champ transparent qui prend toute la capsule
await p.evaluate(()=>{try{closeAccountPage()}catch(e){};switchView('comparateur')});await p.waitForTimeout(1000);
const q=await p.evaluate(()=>{const l=document.querySelector('#cpf-host .cpx-q'),i=l&&l.querySelector('input');if(!i)return null;
  const rl=l.getBoundingClientRect(),ri=i.getBoundingClientRect(),sv=l.querySelector('svg').getBoundingClientRect();
  return {fond:getComputedStyle(i).backgroundColor,reste:Math.round(rl.right-ri.right),largeur:Math.round(ri.width),capsule:Math.round(rl.width),icone:Math.round(sv.width)}});
ok(q&&/rgba\(0, 0, 0, 0\)|transparent/.test(q.fond)&&q.reste<=14,'comparateur : le champ de la recherche est transparent et va jusqu’au bout de la capsule ('+JSON.stringify(q)+')');
await p.fill('#cpf-host .cpx-q input','Apex');await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.querySelector('#cpf-host .cpx-q input').value==='Apex'&&document.querySelectorAll('#cpf-host .cpx-c').length>0),'comparateur : la recherche marche toujours');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.join(' | '):''));
await fin();
