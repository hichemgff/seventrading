// Le calendrier refait : P&L par jour (carte de chaleur), semaine, chiffres du mois, portée, couches, année, panneau du jour (note, étiquette, ajouts), clavier.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8451,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>{localStorage.removeItem('jd-kal');KAL.vue='mois';KAL.portee='tout';calMonth='2026-07';switchView('calendar')});await p.waitForTimeout(1200);
const a=await p.evaluate(()=>{
  const d=getUserData();let pl=0,n=0;const jours={};
  Object.values(d.accounts).forEach(ac=>['challenge','funded'].forEach(ph=>(ac[ph]&&ac[ph].days||[]).forEach(j=>{const iso=String(j.date||'').slice(0,10);if(iso.startsWith('2026-07')){pl+=parseFloat(j.pl)||0;jours[iso]=1}})));
  const txt=document.querySelector('#kal .kal-k.vedette b').textContent;
  return {pl:Math.round(pl),txt,jours:Object.keys(jours).length,cases:document.querySelectorAll('#kal .kal-j').length,sem:document.querySelectorAll('#kal .kal-sem').length,
    col:document.querySelectorAll('#kal .kal-j.pos:not(.hors),#kal .kal-j.neg:not(.hors)').length};
});
ok(+a.txt.replace(/[^\d−-]/g,'').replace('−','-')===a.pl,'P&L du mois '+a.txt+' = '+a.pl);
ok(a.col===a.jours&&a.cases%7===0&&a.sem===a.cases/7,'cases colorées '+a.col+' = jours tradés '+a.jours+' · '+a.sem+' semaines');
await p.screenshot({path:S+'shots/kal_mois_'+W+'.png',fullPage:true});
// Portée : challenges seulement
const ch=await p.evaluate(()=>{kalPortee('challenge');const t=document.querySelector('#kal .kal-k.vedette b').textContent;kalPortee('tout');return t});
ok(ch!==a.txt,'portée Challenges : '+ch);
// Un compte : la liste maison (pas de menu natif), recherche, choix
await p.click('#kal .kal-cpt-b');await p.waitForSelector('#kal-cpt');
const lc=await p.evaluate(()=>({n:document.querySelectorAll('#kal-cpt .kal-cpt-l button').length,sel:document.querySelectorAll('#kal select').length,lw:document.querySelector('#kal-cpt .jd-flogo')?.getBoundingClientRect().width}));
await p.click('#kal-cpt .kal-cpt-l button');await p.waitForTimeout(400);
const un=await p.evaluate(()=>({p:KAL.portee,b:document.querySelector('#kal .kal-cpt-b').classList.contains('on')}));
ok(lc.n>0&&lc.sel===0&&lc.lw<=24&&un.p.startsWith('c:')&&un.b,'un compte : liste maison ('+lc.n+'), choisi '+un.p);
await p.evaluate(()=>kalPortee('tout'));
// Annonces macro jusqu'à fin 2026
ok(await p.evaluate(()=>macroDe('2026-12-10').includes('CPI')&&macroDe('2026-11-06').includes('NFP')&&macroDe('2026-12-09').includes('FOMC')),'annonces macro jusqu\'à décembre 2026');
// Couches : retirer l'argent
await p.evaluate(()=>kalCouche('argent'));
ok(await p.evaluate(()=>!document.querySelector('#kal .kal-pay,#kal .kal-dep')),'couche Argent masquée');
await p.evaluate(()=>kalCouche('argent'));
// Panneau du jour
const iso=await p.evaluate(()=>{const b=document.querySelector('#kal .kal-j.pos:not(.hors)');b.click();return b.getAttribute('onclick').match(/'(.+)'/)[1]});
await p.waitForTimeout(500);
const pa=await p.evaluate(()=>({logos:[...document.querySelectorAll('#kal-p .jd-flogo')].every(l=>l.getBoundingClientRect().width<=30),ids:/\bACC-\d/.test(document.getElementById('kal-p').textContent),on:document.getElementById('kal-p').classList.contains('on'),n:document.querySelectorAll('#kal-p .kal-p-c').length,sel:!!document.querySelector('#kal .kal-j.sel')}));
ok(pa.logos&&!pa.ids,'panneau : logos à leur taille, aucun identifiant interne');
ok(pa.on&&pa.n>0&&pa.sel,'panneau du jour ouvert ('+iso+') : '+pa.n+' séances');
await p.screenshot({path:S+'shots/kal_jour_'+W+'.png'});
// Note et étiquette
await p.fill('#kal-p textarea','FOMC, j\'ai coupé tôt');await p.waitForTimeout(900);
await p.evaluate(iso=>kalTag(iso,'news'),iso);await p.waitForTimeout(300);
const no=await p.evaluate(iso=>({n:getUserData().calNotes[iso],ic:!!document.querySelector('#kal .kal-j.sel .kal-not'),t:document.querySelector('#kal .kal-j.sel').classList.contains('t-news')}),iso);
ok(no.n&&no.n.txt==="FOMC, j'ai coupé tôt"&&no.n.tag==='news'&&no.ic&&no.t,'note et étiquette enregistrées, visibles sur la case');
// Clavier : jour suivant
await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);
const suiv=await p.evaluate(()=>KAL.sel);
ok(suiv>iso,'→ : jour suivant ('+suiv+')');
// Ajout d'une dépense datée du jour
await p.evaluate(iso=>kalAjout(iso,'dep'),iso);await p.waitForTimeout(400);
ok(await p.evaluate(iso=>document.getElementById('cpa').classList.contains('on')&&CPA.f.date===iso&&CPA.mode==='dep',iso),'« + Dépense » ouvre le centre d\'ajout à la bonne date');
await p.evaluate(()=>cpaFermer(true));
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.getElementById('kal-p').classList.contains('on')),'Échap ferme le panneau');
// Année
await p.evaluate(()=>kalVue('annee'));await p.waitForTimeout(500);
const an=await p.evaluate(()=>({m:document.querySelectorAll('#kal .kal-mo').length,c:document.querySelectorAll('#kal .kal-mo-g i.pos,#kal .kal-mo-g i.neg').length}));
ok(an.m===12&&an.c>0,'vue Année : 12 mois, '+an.c+' jours colorés');
await p.screenshot({path:S+'shots/kal_annee_'+W+'.png',fullPage:true});
await p.evaluate(()=>document.querySelectorAll('#kal .kal-mo')[6].click());await p.waitForTimeout(400);
ok(await p.evaluate(()=>KAL.vue==='mois'&&calKey()==='2026-07'),'clic sur un mois : retour à la vue Mois');
// Relief 3D
await p.evaluate(()=>{KAL.relief=false;kalRelief()});await p.waitForTimeout(900);
const rl=await p.evaluate(()=>({on:!!document.querySelector('#kal .kal-scene.relief'),tours:document.querySelectorAll('#kal .kal-tour').length,b:document.querySelector('#kal .kal-relief-b').classList.contains('on')}));
ok(rl.on&&rl.tours===a.jours&&rl.b,'Relief 3D : '+rl.tours+' tours');
await p.screenshot({path:S+'shots/kal_relief_'+W+'.png'});
await p.evaluate(()=>kalRelief());
// L'accueil : le même calendrier, en petit ; un clic mène au jour
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(800);
const ac=await p.evaluate(()=>({j:document.querySelectorAll('#kal-home .kal-j').length,old:!!document.getElementById('hcal-grid')}));
ok(ac.j>=28&&!ac.old,'accueil : nouveau calendrier ('+ac.j+' cases)');
await p.evaluate(()=>document.querySelector('#kal-home .kal-j.pos').click());await p.waitForTimeout(600);
ok(await p.evaluate(()=>currentView==='calendar'&&document.getElementById('kal-p').classList.contains('on')),'clic sur un jour de l\'accueil : le panneau du jour s\'ouvre');
await p.evaluate(()=>kalFermer());
// Before 30 : l'argent réel au même dessin
await p.evaluate(()=>{currentUser={uid:'moi',email:'hichemgff@gmail.com'};const d=getUserData();ensureBefore30Shape(d);const k=todayISO().slice(0,7),P=B30_POCKETS.map(x=>x.id);
  [[2,1200,0],[9,-45,1],[15,-300,2]].forEach(([j,v,i])=>d.before30.moves.push({id:'t'+j,pocket:P[i],date:k+'-'+String(j).padStart(2,'0'),label:'t',amount:v}));switchView('before30');before30Tab('calendrier')});
await p.waitForTimeout(800);
const b3=await p.evaluate(()=>({j:document.querySelectorAll('#b30-kal .kal-j').length,c:document.querySelectorAll('#b30-kal .kal-j.pos,#b30-kal .kal-j.neg').length,old:!!document.getElementById('b30-cal-grid')}));
ok(b3.j>=28&&b3.c===3&&!b3.old,'Before 30 : nouveau calendrier, '+b3.c+' jours avec mouvement');
await p.screenshot({path:S+'shots/kal_b30_'+W+'.png',fullPage:true});
const larg=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
ok(larg,'rien ne déborde en largeur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
