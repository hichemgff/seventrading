// La feuille « Saisir ma séance » (outils/comptes/seance.js) : un client ne trouvait pas où rentrer ses trades
// (« obligé de descendre tout en bas pour créer une ligne »). L'action principale de la fiche ouvre une feuille :
// importer le relevé Tradovate (l'aperçu habituel, puis la séance ouverte) ou saisir à la main (le jour, le
// résultat, la note, les notes), une séance déjà là se met à jour, une nouvelle prend sa place dans l'ordre des dates.
//   node seance.mjs 1440 900   (et 390 844, 360 740)
import fs from 'fs';
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), tel=W<700;
const {p,errs,fin}=await ouvrir(8471+(W%97),W,H,false);
const dlg=[];p.on('dialog',d=>{dlg.push(d.type()+': '+d.message());d.dismiss()});
let ko=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){ko++;process.exitCode=1}};
const pause=ms=>p.waitForTimeout(ms);
await empireGros(p);
// Un compte en cours, ses séances, un groupe linké pour un autre.
const C=await p.evaluate(()=>{
  const A=getUserData().accounts, L=Object.keys(A).filter(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active');
  const d=getUserData();d.liens=[{id:'lk-sj',nom:'Mes deux Apex',comptes:[L[1],L[2]]}];
  return {nom:L[0],lie:L[1],neuf:L[3],n:A[L[0]].challenge.days.length};
});
await p.evaluate(n=>{const a=getUserData().accounts[n];a.challenge.days=[];},C.neuf);
const fiche=async nom=>{await p.evaluate(n=>{try{closeAccountPage()}catch(_){};openPhase('challenge');openAccountPage(n);window.scrollTo(0,0)},nom);await pause(900)};
const sheet=()=>p.evaluate(()=>{const o=document.getElementById('sj');if(!o)return null;const b=o.querySelector('.sj').getBoundingClientRect();
  return {mode:o.querySelector('.sj-mode [aria-checked=true]')?.dataset.mode,titre:o.querySelector('#sj-t')?.textContent,sous:o.querySelector('#sj-st')?.textContent,
    role:o.querySelector('.sj').getAttribute('role'),modal:o.querySelector('.sj').getAttribute('aria-modal'),focus:o.contains(document.activeElement),
    jours:[...o.querySelectorAll('.sj-j')].map(x=>x.dataset.jour+(x.getAttribute('aria-checked')==='true'?'*':'')+'|'+x.querySelector('em').textContent),
    deja:o.querySelector('.sj-deja')?.textContent||'',ok:(o.querySelector('[data-a=ok]')?.textContent||'').replace(/\s+/g,' '),msg:o.querySelector('.sj-msg')?.textContent||'',
    montant:o.querySelector('#sj-montant')?.value,res:o.querySelector('.sj-res [aria-checked=true]')?.dataset.res||'',
    relève:!!o.querySelector('.sj-res')===false&&/relevé/.test(o.textContent),box:[b.left,b.top,b.right,b.bottom],titres:o.querySelectorAll('[title]').length,
    lien:o.querySelector('[data-a=groupe]')?.textContent||''}});
const jours=()=>p.evaluate(n=>getUserData().accounts[n].challenge.days.map(d=>({date:String(d.date||'').slice(0,10),pl:d.pl,st:d.status,sc:d.score,nt:d.notes})),C.nom);
const auj=await p.evaluate(()=>todayISO());

// ── 1. Le pupitre porte l'action principale ──
await fiche(C.nom);
const cta=await p.evaluate(()=>{const v=[...document.querySelectorAll('#modal-hero .sj-cta')].filter(e=>e.offsetParent);const r=v[0]&&v[0].getBoundingClientRect();
  return {n:v.length,txt:v[0]&&v[0].textContent.trim(),haut:r?Math.round(r.top+window.scrollY):-1,large:r?Math.round(r.width):0}});
ok(cta.n===1&&cta.txt==='Saisir ma séance','le pupitre montre « Saisir ma séance » ('+cta.n+', '+cta.txt+')');
ok(cta.haut>0&&cta.haut<(tel?H-60:420),'… en haut de la fiche, visible sans défiler ('+cta.haut+' px)');
if(tel)ok(cta.large>=W-80,'au téléphone, le bouton prend toute la largeur ('+cta.large+' px)');
await p.screenshot({path:S+'shots/seance_pupitre_'+W+'.png'});
await p.click('#modal-hero .sj-cta:visible');await pause(500);
let s=await sheet();
ok(s&&s.role==='dialog'&&s.modal==='true'&&s.titre==='Ta séance','la feuille s’ouvre (dialogue modal « Ta séance »)');
ok(s&&s.focus,'le focus est dans la feuille');
ok(s&&s.box[0]>=-1&&s.box[1]>=-1&&s.box[2]<=W+1&&s.box[3]<=H+1,'la feuille tient dans l’écran '+JSON.stringify(s&&s.box));
ok(s&&!s.titres,'aucune bulle title dans la feuille');
ok(s&&s.mode==='main','un compte qui n’a que des saisies à la main ouvre sur « Saisir à la main » ('+(s&&s.mode)+')');
ok(s&&s.jours.length===4&&s.jours[0].startsWith(auj)&&/Aujourd/.test(s.jours[0])&&s.jours[0].includes('*'),'quatre jours de bourse, aujourd’hui choisi : '+(s&&s.jours.join(' ')));
await p.screenshot({path:S+'shots/seance_main_'+W+'.png'});
// Le week-end, le jour proposé est le dernier jour de bourse.
const we=await p.evaluate(()=>({l:sjOuvres(4,'2026-10-17'),m:sjJourMot('2026-10-16','2026-10-17'),m2:sjJourMot('2026-10-15','2026-10-17')}));
ok(we.l.join()==='2026-10-16,2026-10-15,2026-10-14,2026-10-13'&&we.m==='Hier'&&we.m2==='Jeudi','un samedi : vendredi (« Hier »), jeudi… '+JSON.stringify(we));

// ── 2. Saisir à la main : la validation, puis une nouvelle séance ──
await p.click('#sj [data-a=ok]');await pause(250);
s=await sheet();ok(s&&/gain, un breakeven ou une perte/.test(s.msg),'sans résultat : la feuille le demande ('+(s&&s.msg)+')');
await p.click('#sj [data-res=validated]');await pause(150);
await p.click('#sj [data-a=ok]');await pause(250);
s=await sheet();ok(s&&/montant/.test(s.msg),'sans montant : la feuille le demande ('+(s&&s.msg)+')');
const avant=await jours();
await p.fill('#sj-montant','1 250,50');
await p.click('#sj [data-score="7"]');await pause(120);
await p.fill('#sj-notes','Deux entrées propres sur le range.');
await p.click('#sj [data-a=ok]');await pause(900);
let J=await jours();
const nv=J.filter(d=>d.date===auj);
ok(!(await sheet()),'la feuille se ferme après l’enregistrement');
ok(J.length===avant.length+1&&nv.length===1&&nv[0].pl===1250.5&&nv[0].st==='validated'&&nv[0].sc===7&&/propres/.test(nv[0].nt),'la séance du jour est écrite : '+JSON.stringify(nv[0]));
ok(J.map(d=>d.date).filter(Boolean).every((d,i,t)=>!i||t[i-1]<=d),'les séances restent dans l’ordre des dates');
const vue=await p.evaluate(iso=>{const i=getUserData().accounts[currentAccount].challenge.days.findIndex(d=>String(d.date).slice(0,10)===iso);const c=document.getElementById('dc-'+i);
  const r=c&&c.getBoundingClientRect();return {i,open:!!(c&&c.classList.contains('open')),vu:!!(r&&r.top<innerHeight&&r.bottom>0)}},auj);
ok(vue.open&&vue.vu,'la séance s’ouvre et vient à l’écran ('+JSON.stringify(vue)+')');
await p.screenshot({path:S+'shots/seance_apres_'+W+'.png'});

// ── 3. La même date : la séance se met à jour, pas de doublon ──
await p.evaluate(()=>window.scrollTo(0,0));await pause(200);
await p.click('#modal-hero .sj-cta:visible');await pause(450);
s=await sheet();
ok(s&&/déjà là/.test(s.deja)&&s.ok==='Mettre à jour la séance','la séance du jour est reconnue (« '+(s&&s.deja.trim())+' », « '+(s&&s.ok)+' »)');
ok(s&&s.montant==='1250,5'&&s.res==='validated','… et ses valeurs sont reprises ('+(s&&s.montant)+', '+(s&&s.res)+')');
await p.click('#sj [data-res=failed]');await pause(120);
await p.fill('#sj-montant','320');
await p.press('#sj-montant','Enter');await pause(800);
J=await jours();
ok(J.length===avant.length+1&&J.filter(d=>d.date===auj).length===1&&J.find(d=>d.date===auj).pl===-320&&J.find(d=>d.date===auj).st==='failed','Entrée met la séance à jour : −320 $, perte, sans doublon');

// ── 4. Une autre date, plus ancienne que toutes : elle passe en tête, les séances dépliées le restent ──
const ouverte=await p.evaluate(()=>{const n=document.querySelectorAll('#modal-days .day-card').length;const i=n-1;if(!document.getElementById('dc-'+i).classList.contains('open'))jourBascule(i);
  return getUserData().accounts[currentAccount].challenge.days[i].date});
await p.click('#modal-hero .sj-cta:visible');await pause(450);
const vieux='2025-06-02';
await p.evaluate(v=>{const i=document.getElementById('sj-date');i.value=v;i.dispatchEvent(new Event('change',{bubbles:true}))},vieux);await pause(200);
s=await sheet();
ok(s&&s.jours.every(x=>!x.includes('*'))&&!s.deja,'« Une autre date » : aucune tuile choisie, pas de séance ce jour-là');
await p.click('#sj [data-res=zero]');await pause(120);
const dis=await p.evaluate(()=>document.getElementById('sj-montant').disabled);
ok(dis,'Breakeven : le montant se coupe');
await p.click('#sj [data-a=ok]');await pause(800);
J=await jours();
ok(J[0].date===vieux&&J[0].pl===0&&J[0].st==='zero','la séance du 2 juin 2025 est la première (S1), breakeven');
const reste=await p.evaluate(d=>{const l=getUserData().accounts[currentAccount].challenge.days;const i=l.findIndex(x=>x.date===d);return document.getElementById('dc-'+i).classList.contains('open')},ouverte);
ok(reste,'la séance qui était dépliée l’est toujours après le décalage');

// ── 5. Le clavier : flèches dans les choix, Tab qui tourne, Échap qui rend le focus ──
await p.evaluate(()=>window.scrollTo(0,0));await pause(200);
await p.focus('#modal-hero .sj-cta:visible');await p.keyboard.press('Enter');await pause(450);
await p.focus('#sj [data-res=validated]');await p.keyboard.press('ArrowRight');await pause(100);
s=await sheet();ok(s&&s.res==='zero','→ dans le résultat : Breakeven ('+(s&&s.res)+')');
let tour=new Set();
for(let i=0;i<34;i++){await p.keyboard.press(i%9===8?'Shift+Tab':'Tab');const f=await p.evaluate(()=>{const o=document.getElementById('sj'),a=document.activeElement;return o&&o.contains(a)?(a.dataset.f||a.id||a.className):'sorti'});if(f==='sorti'){tour='sorti';break}tour.add(f)}
tour=tour==='sorti'?tour:tour.size;
ok(tour!=='sorti'&&tour>4,'Tab tourne dans la feuille ('+tour+' éléments)');
await p.keyboard.press('Escape');await pause(350);
const fo=await p.evaluate(()=>({ouverte:!!document.getElementById('sj'),cta:document.activeElement&&document.activeElement.classList.contains('sj-cta')}));
ok(!fo.ouverte&&fo.cta,'Échap ferme la feuille et rend le focus au bouton');

// ── 6. Le relevé : la feuille → l'aperçu de l'import → la séance ouverte ──
const csv=['symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration',
 'MNQZ6,-2,0,0.25,951,952,2,21000.25,21010.25,$40.00,10/09/2026 15:31:02,10/09/2026 15:35:10,4min',
 'MNQZ6,-2,0,0.25,954,953,2,21020.00,21032.00,$48.00,10/09/2026 15:50:00,10/09/2026 15:42:00,8min'].join('\n');
fs.writeFileSync(S+'shots/seance_test.csv',csv);fs.writeFileSync(S+'shots/seance_test.txt','pas un relevé');
await p.evaluate(()=>window.scrollTo(0,0));await pause(200);
await p.click('#modal-hero .sj-cta:visible');await pause(450);
await p.click('#sj [data-mode=csv]');await pause(200);
s=await sheet();ok(s&&s.mode==='csv','« Importer le relevé »');
await p.screenshot({path:S+'shots/seance_csv_'+W+'.png'});
await p.setInputFiles('#sj-file',S+'shots/seance_test.txt');await pause(300);
s=await sheet();ok(s&&/pas un relevé CSV/.test(s.msg),'un fichier qui n’est pas un CSV : la feuille le dit ('+(s&&s.msg)+')');
await p.setInputFiles('#sj-file',S+'shots/seance_test.csv');await pause(900);
const imp=await p.evaluate(()=>({sheet:!!document.getElementById('sj'),apercu:document.getElementById('tv-imp-overlay').classList.contains('active')}));
ok(!imp.sheet&&imp.apercu,'le CSV choisi : la feuille laisse place à l’aperçu de l’import');
if(imp.apercu){await p.click('#tv-imp-ok');await pause(1200)}
const ci=await p.evaluate(()=>{const l=getUserData().accounts[currentAccount].challenge.days;const i=l.findIndex(x=>String(x.date).slice(0,10)==='2026-10-09');const c=document.getElementById('dc-'+i);const r=c&&c.getBoundingClientRect();
  return {i,pl:i>=0?l[i].pl:null,open:!!(c&&c.classList.contains('open')),vu:!!(r&&r.top<innerHeight&&r.bottom>0),ordre:l.map(d=>String(d.date||'').slice(0,10)).filter(Boolean)}});
ok(ci.i>=0&&ci.pl>0,'la séance du 9 octobre vient du relevé ('+ci.pl+' $)');
ok(ci.open&&ci.vu,'… et elle s’ouvre à l’écran ('+JSON.stringify({open:ci.open,vu:ci.vu})+')');
ok(ci.ordre.every((d,i,t)=>!i||t[i-1]<=d),'… à sa place dans l’ordre des dates (avant celle du '+auj.slice(8)+')');
// Une séance qui vient d'un relevé : son P&L reste celui des trades, seules la note et les notes se saisissent.
await p.evaluate(()=>window.scrollTo(0,0));await pause(200);
await p.click('#modal-hero .sj-cta:visible');await pause(400);
await p.click('#sj [data-mode=main]');await pause(150);
// (la séance du 9 : sa tuile tant qu'elle est parmi les quatre derniers jours de bourse, sinon « Une autre date »)
if(await p.locator('#sj [data-jour="2026-10-09"]').count())await p.click('#sj [data-jour="2026-10-09"]');
else await p.evaluate(()=>{const i=document.getElementById('sj-date');i.value='2026-10-09';i.dispatchEvent(new Event('change',{bubbles:true}))});
await pause(200);
s=await sheet();ok(s&&s.relève&&/2 trades du relevé/.test(s.deja),'la séance d’un relevé : « calculé depuis ton relevé » ('+(s&&s.deja.trim())+')');
await p.click('#sj [data-score="9"]');await p.click('#sj [data-a=ok]');await pause(700);
const rel=await p.evaluate(()=>{const d=getUserData().accounts[currentAccount].challenge.days.find(x=>String(x.date).slice(0,10)==='2026-10-09');return {pl:d.pl,sc:d.score}});
ok(rel.pl===ci.pl&&rel.sc===9,'… sa note est posée, son P&L ne bouge pas ('+JSON.stringify(rel)+')');

// ── 7. La première ligne du journal, « Saisir une séance », ouvre la feuille (plus de ligne vide) ; la barre collante la porte aussi ──
const n0=(await jours()).length;
await p.evaluate(()=>document.getElementById('cpd-t-seances').scrollIntoView({block:'center'}));await pause(300);
const lg=await p.evaluate(()=>{const h=document.getElementById('modal-days'),a=h.querySelector(':scope>.sj-ajout'),r=a&&a.getBoundingClientRect();
  return {premiere:!!a&&h.firstElementChild===a,txt:a?a.querySelector('b').textContent:'',h:r?Math.round(r.height):0,pastille:getComputedStyle(document.querySelector('#cpd-t-seances .fc-add-day')).display}});
ok(lg.premiere&&lg.txt==='Saisir une séance'&&lg.h>=44,'le journal commence par « Saisir une séance » '+JSON.stringify(lg));
ok(lg.pastille==='none','… et la petite pastille « + Séance » du titre n’est plus là (elle redirait la même chose)');
await p.click('#modal-days>.sj-ajout');await pause(400);
ok(!!(await sheet())&&(await jours()).length===n0,'« Saisir une séance » ouvre la feuille, sans ajouter de ligne vide');
await p.keyboard.press('Escape');await pause(300);
await p.evaluate(()=>window.scrollTo({top:2200,behavior:'instant'}));await pause(600);
const plus=await p.evaluate(()=>{const b=document.querySelector('.cpd-nav .cpd-nav-plus');const cs=b&&getComputedStyle(b);const r=b&&b.getBoundingClientRect();
  return {vis:!!(b&&cs.visibility==='visible'&&+cs.opacity>.9),colle:document.getElementById('cpd-nav').classList.contains('colle'),r:r?[Math.round(r.left),Math.round(r.right),Math.round(r.height)]:null}});
ok(plus.vis&&plus.colle,'la barre collante montre « + Séance » une fois le pupitre passé '+JSON.stringify(plus));
ok(plus.r&&plus.r[1]<=W&&plus.r[2]>=40,'… dans l’écran, cible de 40 px au moins');
await p.screenshot({path:S+'shots/seance_barre_'+W+'.png'});
await p.click('.cpd-nav .cpd-nav-plus');await pause(400);
ok(!!(await sheet()),'… et l’ouvre');
await p.keyboard.press('Escape');await pause(300);
// (le bouton qui a encore le focus reste visible : on le lâche d'abord)
await p.evaluate(()=>{document.activeElement&&document.activeElement.blur();window.scrollTo({top:0,behavior:'instant'})});await pause(700);
const nav=await p.evaluate(()=>({plusVis:getComputedStyle(document.querySelector('.cpd-nav .cpd-nav-plus')).visibility,on:[...document.querySelectorAll('.cpd-nav-in>button.on')].length,plusOn:document.querySelector('.cpd-nav .cpd-nav-plus').classList.contains('on')}));
ok(nav.plusVis==='hidden'&&!nav.plusOn,'en haut de la fiche, le bouton de la barre se cache (le pupitre porte l’action) '+JSON.stringify(nav));

// ── 8. Un compte lié : la feuille le dit et mène au groupe ──
await fiche(C.lie);
await p.click('#modal-hero .sj-cta:visible');await pause(400);
await p.click('#sj [data-mode=csv]');await pause(150);
s=await sheet();ok(s&&s.lien==='Ouvrir le groupe'&&/Mes deux Apex/.test(await p.evaluate(()=>document.getElementById('sj').textContent)),'compte lié : « Compte lié à « Mes deux Apex » » et « Ouvrir le groupe »');
await p.click('#sj [data-a=groupe]');await pause(700);
ok(await p.evaluate(()=>currentView==='lien'||!!document.querySelector('#view-lien.active,#view-lien:not([style*="none"])')),'« Ouvrir le groupe » ouvre la page du groupe');

// ── 8 bis. Un compte validé ou cramé garde « Saisir ma séance » (on y saisit la séance qui l'a validé ou cramé) ──
const fins=await p.evaluate(()=>{const A=getUserData().accounts,K=Object.keys(A);return {passe:K.find(k=>A[k].phase==='challenge'&&A[k].state==='passed'),crame:K.find(k=>A[k].state==='blown')}});
for(const [quoi,k] of Object.entries(fins)){
  if(!k){ok(false,'un compte '+quoi+' dans les données');continue}
  await p.evaluate(k=>{try{closeAccountPage()}catch(_){};const a=getUserData().accounts[k];openPhase(a.phase==='funded'?'funded':'challenge');openAccountPage(k);window.scrollTo(0,0)},k);await pause(900);
  const b=await p.evaluate(()=>{const v=[...document.querySelectorAll('#modal-hero .sj-cta')].filter(e=>e.offsetParent);const h=getComputedStyle(document.getElementById('modal-hero'));
    return {n:v.length,txt:v[0]&&v[0].textContent.trim(),rond:h.borderBottomLeftRadius,filet:h.borderBottomWidth}});
  ok(b.n===1&&b.txt==='Saisir ma séance','compte '+quoi+' : « Saisir ma séance » dans le pupitre ('+JSON.stringify(b)+')');
  ok(parseFloat(b.rond)>=20&&b.filet==='1px','… et le pupitre est arrondi en bas, avec son filet ('+b.rond+', '+b.filet+')');
  await p.click('#modal-hero .sj-cta:visible');await pause(400);
  ok(!!(await sheet()),'… qui ouvre la feuille');
  await p.keyboard.press('Escape');await pause(300);
}

// ── 9. Le journal vide dit quoi faire ──
await fiche(C.neuf);
ok(!(await p.evaluate(()=>!!document.querySelector('#modal-days>.sj-ajout'))),'journal vide : pas de ligne « Saisir une séance » (ses deux boutons le disent)');
const vide=await p.evaluate(()=>{const v=document.querySelector('#modal-days .fc-vide .sj-vide');return v?{t:v.querySelector('b').textContent,b:[...v.querySelectorAll('button')].map(x=>x.textContent.trim())}:null});
ok(vide&&vide.t==='Ta première séance'&&vide.b.join('|')==='Importer mon relevé|Saisir à la main','journal vide : '+JSON.stringify(vide));
await p.evaluate(()=>document.querySelector('#modal-days .fc-vide').scrollIntoView({block:'center'}));await pause(300);
await p.screenshot({path:S+'shots/seance_vide_'+W+'.png'});
await p.click('#modal-days .sj-vide .sj-verre');await pause(400);
s=await sheet();ok(s&&s.mode==='main','« Saisir à la main » ouvre la feuille sur la saisie');
await p.click('#sj [data-res=validated]');await p.fill('#sj-montant','480');await p.click('#sj [data-a=ok]');await pause(800);
ok((await p.evaluate(n=>getUserData().accounts[n].challenge.days.length,C.neuf))===1&&!!(await p.evaluate(()=>document.querySelector('#modal-days .day-card.open'))),'la première séance est créée et ouverte');

// ── 10. Depuis une carte du tableau de bord : le menu ⋯ ──
await p.evaluate(()=>{closeAccountPage();openPhase('challenge');window.scrollTo(0,0)});await pause(900);
const mb=await p.evaluate(()=>{const c=[...document.querySelectorAll('.account-card.cpt-c.cpt-active')].find(x=>x.offsetParent);if(!c)return null;c.scrollIntoView({block:'center'});return c.querySelector('.cpt-mb')?1:0});
if(mb){
  await pause(300);
  await p.evaluate(()=>{const c=[...document.querySelectorAll('.account-card.cpt-c.cpt-active')].find(x=>x.offsetParent);c.querySelector('.cpt-mb').click()});await pause(300);
  const it=await p.evaluate(()=>[...document.querySelectorAll('.cpt-menu .cpt-mi')].map(x=>x.textContent.trim()));
  ok(it[0]==='Saisir ma séance','le menu ⋯ d’une carte commence par « Saisir ma séance » ('+it.slice(0,3).join(' | ')+')');
  await p.click('.cpt-menu .cpt-mi >> nth=0');await pause(1100);
  s=await sheet();ok(s&&await p.evaluate(()=>currentView==='account'),'… la fiche s’ouvre, puis la feuille');
  if(s)await p.keyboard.press('Escape');
}else ok(false,'une carte en cours à l’écran');
// Le menu ⋯ de la fiche ne la répète pas (le pupitre la porte).
await fiche(C.nom);
await p.click('#modal-hero .cpt-mb');await pause(300);
ok(!(await p.evaluate(()=>[...document.querySelectorAll('.cpt-menu .cpt-mi')].some(x=>/Saisir ma séance/.test(x.textContent)))),'le menu ⋯ de la fiche ne répète pas l’action du pupitre');
await p.keyboard.press('Escape');await pause(200);

// ── 11. Au téléphone et au doigt ──
if(tel){
  await p.click('#modal-hero .sj-cta:visible');await pause(500);
  const m=await p.evaluate(()=>{const b=document.querySelector('#sj .sj').getBoundingClientRect();const L=[...document.querySelectorAll('#sj button,#sj input:not([type=file]),#sj textarea')].filter(e=>e.offsetParent);
    const trop=[...document.querySelectorAll('#sj *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).map(e=>e.className||e.tagName).slice(0,4);
    return {bas:Math.round(innerHeight-b.bottom),large:Math.round(b.width),petits:L.filter(e=>{const r=e.getBoundingClientRect();return r.height<34}).map(e=>e.dataset.f||e.className).slice(0,6),trop}});
  ok(m.bas<=1&&m.large>=W-1,'au téléphone, la feuille monte du bas sur toute la largeur '+JSON.stringify({bas:m.bas,large:m.large}));
  ok(!m.trop.length,'rien ne sort de l’écran '+m.trop.join(','));
  await p.screenshot({path:S+'shots/seance_tel_'+W+'.png'});
  await p.click('#sj [data-mode=csv]');await pause(200);
  await p.screenshot({path:S+'shots/seance_tel_csv_'+W+'.png'});
  await p.click('#sj [data-mode=main]');await pause(250);
  await p.screenshot({path:S+'shots/seance_tel_main_'+W+'.png'});
  await p.evaluate(()=>{const c=document.querySelector('#sj .sj-corps');c.scrollTop=c.scrollHeight});await pause(150);
  await p.screenshot({path:S+'shots/seance_tel_main2_'+W+'.png'});
  await p.keyboard.press('Escape');await pause(400);
}
// L'ancien thème : « + Séance » garde son geste d'autrefois.
const ancien=await p.evaluate(()=>{document.documentElement.classList.remove('v2');const n=getUserData().accounts[currentAccount].challenge.days.length;sjOuvrir();
  const r={sheet:!!document.getElementById('sj'),plus:getUserData().accounts[currentAccount].challenge.days.length-n};
  const l=getUserData().accounts[currentAccount].challenge.days;l.pop();document.documentElement.classList.add('v2');return r});
ok(!ancien.sheet&&ancien.plus===1,'ancien thème : « + Séance » ajoute une séance comme avant '+JSON.stringify(ancien));
ok(!errs.length&&!dlg.length,'aucune erreur ni fenêtre native '+errs.concat(dlg).join(' ; '));
console.log(ko?ko+' échec(s)':'TOUT EST BON');
await fin();
