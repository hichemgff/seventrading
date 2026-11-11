// La synchro Tradovate dans Mes comptes (outils/tradovate/comptes-sync.js, 9 novembre 2026 ; demande de l'utilisateur : « quand on
// ajoute un compte, pouvoir synchroniser automatiquement, l'explication et le lien de l'extension ; une pastille à côté de
// Challenges, Financés, Live, Démo quand un compte est détecté, et une notification ; les infos de Mon profil sur la synchro dans
// Mes comptes, pas dans Mon profil ») : un membre sans la synchro ne voit rien ; pour Hichem, Mon profil n'a plus le panneau, les
// pastilles des phases (bascule et menu), les notifications, la plaque de chaque phase (ses comptes détectés et reliés), relier et
// ignorer qui retirent la pastille, « Comment ça marche ? » et le lien de l'extension (le zip servi, sa version), « Nouveau
// compte » (les comptes détectés, relier le compte qu'on crée), la plaque repliée qui se souvient ; rien de natif, aucun title.
//   node tvcomptes.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import fs from 'fs';
import {execFileSync} from 'child_process';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8583+(W<700?1:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const pause=ms=>p.waitForTimeout(ms);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
const RAC=new URL('../../',import.meta.url).pathname;

// ── 0. Le lien de l'extension : le zip servi par Vercel, à la version du manifest ──
{const man=JSON.parse(fs.readFileSync(RAC+'extension/tradovate-minotor/manifest.json','utf8'));
 const cs=fs.readFileSync(RAC+'outils/tradovate/comptes-sync.js','utf8'), v=(/TSC_EXT\s*=\s*\{\s*ver:\s*'([^']+)'/.exec(cs)||[])[1];
 const zip=RAC+'telechargements/minotor-tradovate.zip';
 let zm='';try{zm=execFileSync('unzip',['-p',zip,'tradovate-minotor/manifest.json']).toString()}catch(_){}
 ok(v===man.version,'le lien annonce la version du manifest ('+v+' = '+man.version+')');
 ok(zm.includes('"version": "'+man.version+'"'),'telechargements/minotor-tradovate.zip existe et porte cette version (python3 -I outils/tradovate/empaqueter.py)');
 const vi=fs.readFileSync(RAC+'.vercelignore','utf8');
 ok(!/^telechargements/m.test(vi)&&/^extension$/m.test(vi),'Vercel sert telechargements/ ; le dossier source extension/ reste ignoré');}

const etat=()=>p.evaluate(()=>{
  const pt=id=>{const e=document.querySelector(id+'>.tsc-pt');return e?e.textContent:''};
  const nav=ph=>{const e=document.querySelector('.nav-item[data-phase="'+ph+'"]>.tsc-pt');return e?e.textContent:''};
  const box=document.getElementById('tsc'),pref=document.getElementById('tvx-pref');
  return {c:pt('#btn-c'),f:pt('#btn-f'),l:pt('#btn-l'),d:pt('#btn-d'),nc:nav('challenge'),nf:nav('funded'),nl:nav('live'),nd:nav('demo'),
    tsc:!!box,ouvert:!!box&&box.classList.contains('ouvert'),phase:pref&&pref.getAttribute('data-phase'),txt:box?box.textContent.replace(/\s+/g,' '):'',
    tete:box?(box.querySelector('.tsc-tt em')||{}).textContent:''};
});
const phase=async ph=>{await p.evaluate(ph=>openPhase(ph),ph);await pause(450)};

// ── 1. Un membre sans la synchro : ni pastille, ni plaque, ni bloc dans « Nouveau compte » ──
{const r=await p.evaluate(async()=>{
  window.fbFns=null;currentUser={uid:'u-tsc',email:'t@e.fr'};tvxDemarrer();
  window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
  window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[{cle:'demo|701',env:'demo',id:701,nom:'APEX-701',taille:50000}]},location.origin);
  await new Promise(r=>setTimeout(r,400));openPhase('challenge');await new Promise(r=>setTimeout(r,400));
  addAccount();await new Promise(r=>setTimeout(r,300));const w=!!document.getElementById('wiz-tvx');closeSizePicker();
  return {pt:document.querySelectorAll('.tsc-pt').length,tsc:!!document.getElementById('tsc'),w};
 });
 ok(!r.pt&&!r.tsc&&!r.w,'un membre : ni pastille, ni plaque « Synchro Tradovate », ni bloc dans « Nouveau compte » ('+JSON.stringify(r)+')');}

// ── 2. Hichem : trois comptes apparaissent dans Tradovate ──
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'u-tsc',email:'hichemgff@gmail.com'};
  window.__page=[];window.addEventListener('message',e=>{if(e.data&&e.data.source==='minotor-tvx-page')window.__page.push(e.data)});
  tvxDemarrer();window.postMessage({source:'minotor-tvx-ext',type:'hello',ver:'0.10.6'},location.origin);});
await pause(300);
await p.evaluate(()=>window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[
  {cle:'demo|501',env:'demo',id:501,nom:'APEX-778899-03',taille:50000},
  {cle:'demo|502',env:'demo',id:502,nom:'PA-APEX-123456-02',taille:50000},
  {cle:'live|503',env:'live',id:503,nom:'APEX-LIVE-778',taille:50000}]},location.origin));
await pause(700);
await phase('challenge');
let e=await etat();
ok(e.c==='1'&&e.f==='1'&&e.l==='1'&&!e.d,'la pastille d’un compte détecté sur Challenges, Financés et Live — pas sur Démo ('+[e.c,e.f,e.l,e.d].join(' ')+')');
ok(e.nc==='1'&&e.nf==='1'&&e.nl==='1'&&!e.nd,'… et dans le menu, à côté des mêmes phases');
const n2=await p.evaluate(()=>{const N=notifEtat(getUserData());return (N.liste||[]).filter(x=>x.t==='tvx-compte').map(x=>x.nom)});
ok(n2.length===3,'une notification « Nouveau compte Tradovate » par compte détecté ('+n2.join(', ')+')');
const lab=await p.evaluate(()=>{const e=document.querySelector('#btn-c>.tsc-pt');return e&&e.getAttribute('aria-label')});
ok(/1 compte Tradovate détecté : à relier dans Challenges/.test(lab||''),'la pastille se lit : « '+lab+' »');
// Mon profil n'a plus la synchro
const prof=await p.evaluate(async()=>{openSettings();await new Promise(r=>setTimeout(r,450));const o=document.getElementById('settings-overlay');const la=!!(o&&o.querySelector('.tvx-pref'));const t=!!o&&/Synchro Tradovate/.test(o.textContent||'');try{closeSettings()}catch(_){}return {la,t}});
ok(!prof.la&&!prof.t,'Mon profil n’a plus le panneau de la synchro, ni son nom ('+JSON.stringify(prof)+')');
await phase('challenge');
e=await etat();
ok(e.tsc&&e.ouvert&&e.phase==='challenge','Mes comptes → Challenges : la plaque « Synchro Tradovate », ouverte (un compte à relier)');
ok(/APEX-778899-03/.test(e.txt)&&!/PA-APEX-123456-02/.test(e.txt)&&!/APEX-LIVE-778/.test(e.txt),'… avec le compte détecté de cette phase seulement');
ok(/1 détecté à relier/.test(e.tete||''),'son en-tête : « '+e.tete+' »');
ok(/Comment ça marche/.test(e.txt)&&/Télécharger l’extension · version 0\.10\.6/.test(e.txt),'« Comment ça marche ? » et le lien de l’extension');
const lien=await p.evaluate(()=>{const a=document.querySelector('#tsc a.tsc-dl');return a?{h:a.getAttribute('href'),d:a.getAttribute('download')}:null});
ok(lien&&lien.h==='/telechargements/minotor-tradovate.zip'&&lien.d,'le lien mène au zip de l’extension ('+JSON.stringify(lien)+')');
await p.screenshot({path:S+'shots/tvcomptes_challenge_'+W+'.png'});
await phase('funded');e=await etat();
ok(e.phase==='funded'&&/PA-APEX-123456-02/.test(e.txt)&&!/APEX-778899-03/.test(e.txt),'Financés : le compte « PA-APEX » détecté là');
await phase('live');e=await etat();
ok(e.phase==='live'&&/APEX-LIVE-778/.test(e.txt),'Live : le compte « LIVE » détecté là');

// ── 3. Relier, ignorer : la pastille s'en va ──
const CH=await p.evaluate(()=>{const d=getUserData();return Object.keys(d.accounts).find(n=>!d.accounts[n].tvx&&(d.accounts[n].phase||'challenge')==='challenge'&&!(typeof estDemo==='function'&&estDemo(d.accounts[n])))});
await p.evaluate(n=>tvxLierCle('demo|501',n),CH);await pause(500);
await phase('challenge');e=await etat();
ok(!e.c&&!e.nc,'relié à « '+CH+' » : plus de pastille sur Challenges');
ok(/1 compte relié/.test(e.tete||'')&&new RegExp('APEX-778899-03').test(e.txt),'la plaque de Challenges montre le compte relié et sa synchro (« '+e.tete+' »)');
await p.evaluate(()=>tvxIgnorer('live|503'));await pause(500);e=await etat();
ok(!e.l&&!e.nl&&e.f==='1','« Ignorer » : plus de pastille sur Live ; celle de Financés reste');

// ── 4. La plaque se replie, et s'en souvient ──
await phase('challenge');
await p.evaluate(()=>document.querySelector('#tsc .tsc-tete').click());await pause(200);
let r4=await p.evaluate(()=>({o:document.getElementById('tsc').classList.contains('ouvert'),a:document.querySelector('#tsc .tsc-tete').getAttribute('aria-expanded'),m:localStorage.getItem('jd-tsc-ouv')}));
ok(!r4.o&&r4.a==='false'&&r4.m==='0','un clic sur l’en-tête la replie (aria-expanded, gardé sur l’appareil)');
await phase('funded');await phase('challenge');
r4=await p.evaluate(()=>document.getElementById('tsc').classList.contains('ouvert'));
ok(!r4,'… et elle reste repliée en revenant');
await p.evaluate(()=>{document.querySelector('#tsc .tsc-tete').click()});await pause(150);
const aide=await p.evaluate(()=>{const b=document.querySelector('#tsc .tsc-aide-b');const a0=b.getAttribute('aria-expanded');b.click();return {a0,a1:b.getAttribute('aria-expanded'),vis:getComputedStyle(document.querySelector('#tsc .tsc-aide-c')).display!=='none'}});
ok(aide.a1!==aide.a0&&(aide.a1==='true')===aide.vis,'« Comment ça marche ? » s’ouvre et se ferme ('+JSON.stringify(aide)+')');

// ── 5. « Nouveau compte » : la synchronisation automatique ──
await phase('funded');
await p.evaluate(()=>addAccount());await pause(400);
let w=await p.evaluate(()=>{const b=document.getElementById('wiz-tvx');return b?{t:b.textContent.replace(/\s+/g,' '),cree:b.querySelectorAll('.tsc-b').length,radios:b.querySelectorAll('.lk-wiz-o').length,dl:!!b.querySelector('a.tsc-dl'),dans:!!b.closest('.wiz-step[data-step="0"]')}:null});
ok(w&&w.dans&&/Synchronisation automatique/.test(w.t)&&/PA-APEX-123456-02/.test(w.t),'« Nouveau compte », première étape : « Synchronisation automatique » et le compte détecté');
ok(w&&w.cree===1&&w.radios===2&&w.dl,'… « Créer et relier », « Ou relier le compte que tu crées ici à » (2 choix) et le lien de l’extension');
await p.screenshot({path:S+'shots/tvcomptes_wiz_'+W+'.png'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('#wiz-tvx .lk-wiz-o')].find(x=>x.dataset.v==='demo|502');b.click()});await pause(150);
const ch=await p.evaluate(()=>({v:wizState.tvxCle,on:!!document.querySelector('#wiz-tvx .lk-wiz-o.on[data-v="demo|502"]')}));
ok(ch.v==='demo|502'&&ch.on,'choisir le compte détecté : il sera relié à la création');
// créer le compte (les réglages de l'assistant posés directement), puis : relié
const cr=await p.evaluate(async()=>{
  const avant=Object.keys(getUserData().accounts);
  wizState.type='funded';wizState.size=50000;wizState.firm=wizState.firm||'Apex Trader Funding';wizState.name='Apex PA test';wizState.n=1;
  try{createAccountFromWizard()}catch(e){return {err:String(e)}}
  await new Promise(r=>setTimeout(r,900));
  const d=getUserData(),neufs=Object.keys(d.accounts).filter(k=>avant.indexOf(k)<0);
  return {neufs,tvx:neufs.map(k=>d.accounts[k].tvx||null)};
});
ok(cr.neufs&&cr.neufs.length===1&&cr.tvx[0]&&cr.tvx[0].id===502,'le compte créé est relié au compte Tradovate choisi ('+JSON.stringify(cr)+')');
try{await p.evaluate(()=>{try{closeSizePicker()}catch(_){}})}catch(_){}
await phase('funded');e=await etat();
ok(!e.f&&!e.nf,'plus aucun compte détecté : plus aucune pastille');
// « Créer et relier » ferme l'assistant et ouvre la feuille du nouveau compte Tradovate
await p.evaluate(()=>window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[{cle:'demo|504',env:'demo',id:504,nom:'APEX-504',taille:25000}]},location.origin));
await pause(500);
await p.evaluate(()=>addAccount());await pause(300);
await p.evaluate(()=>document.querySelector('#wiz-tvx .tsc-b').click());await pause(500);
const fe=await p.evaluate(()=>({wiz:document.getElementById('size-picker-overlay').classList.contains('active'),tvn:!!document.getElementById('tvn')&&getComputedStyle(document.getElementById('tvn')).display!=='none'}));
ok(!fe.wiz&&fe.tvn,'« Créer et relier » : l’assistant se ferme, la feuille du compte Tradovate s’ouvre');
await p.evaluate(()=>{try{tvnFermer()}catch(_){const b=document.querySelector('#tvn .tvn-x, #tvn [data-tvn="fermer"]');if(b)b.click()}});await pause(300);

// ── 5 bis. « Nouveau compte » déjà ouvert, puis le trader ouvre Tradovate : le compte apparaît dans la fenêtre, sans la rouvrir ──
await p.evaluate(()=>addAccount());await pause(400);
const av=await p.evaluate(()=>{const b=document.getElementById('wiz-tvx');return b?b.textContent:''});
await p.evaluate(()=>window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[{cle:'demo|505',env:'demo',id:505,nom:'TAKEPROFIT248961772',taille:25000}]},location.origin));
await pause(900);
const ap=await p.evaluate(()=>{const b=document.getElementById('wiz-tvx');return {t:b?b.textContent.replace(/\s+/g,' '):'',ouvert:document.getElementById('size-picker-overlay').classList.contains('active'),
  cree:b?[...b.querySelectorAll('.tsc-wiz-r b')].map(x=>x.textContent):[]}});
ok(!/TAKEPROFIT248961772/.test(av)&&ap.ouvert&&ap.cree.includes('TAKEPROFIT248961772')&&/Take Profit Trader/.test(ap.t),
  'la fenêtre « Nouveau compte » ouverte, le compte que Tradovate montre ensuite y apparaît, sa firme devinée ('+JSON.stringify(ap.cree)+')');
await p.evaluate(()=>{try{closeSizePicker()}catch(_){}});await pause(200);

// ── 6 bis. Ouverte à tous (11 novembre 2026, « donne accès à la synchro Tradovate à tout le monde ») : comme en production, un
// membre ordinaire a la synchro — la plaque de Mes comptes, la pastille d'un compte détecté, sa notification ──
{const r=await p.evaluate(async()=>{
  window.JD_TVX_TOUS=true;currentUser={uid:'u-tous',email:'membre.lambda@exemple.fr'};
  tvxDemarrer();window.postMessage({source:'minotor-tvx-ext',type:'hello',ver:'0.10.6'},location.origin);
  await new Promise(r=>setTimeout(r,300));
  window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[{cle:'demo|909',env:'demo',id:909,nom:'APEX-909090-01',taille:50000}]},location.origin);
  await new Promise(r=>setTimeout(r,700));openPhase('challenge');await new Promise(r=>setTimeout(r,500));
  const N=notifEtat(getUserData());
  return {aut:tvxAutorise(),tsc:!!document.getElementById('tsc'),pt:(document.querySelector('#btn-c>.tsc-pt')||{}).textContent||'',
    notif:(N.liste||[]).some(x=>x.t==='tvx-compte'&&/909090/.test(x.nom)),txt:/APEX-909090-01/.test((document.getElementById('tsc')||{}).textContent||'')};
 });
 ok(r.aut&&r.tsc&&r.txt&&r.pt&&r.notif,'ouverte à tous : un membre ordinaire a la synchro — la plaque, le compte détecté, sa pastille et sa notification ('+JSON.stringify(r)+')');
 await p.evaluate(()=>{window.JD_TVX_TOUS=false;currentUser={uid:'u-tsc',email:'hichemgff@gmail.com'};});}

// ── 6. Rien de natif, aucun title, rien qui déborde ──
await phase('challenge');
const g=await p.evaluate(()=>{const b=document.getElementById('tsc');const r=b.getBoundingClientRect();
  return {titles:b.querySelectorAll('[title]').length,selVis:[...b.querySelectorAll('select')].filter(s=>s.offsetParent!==null&&getComputedStyle(s).opacity!=='0'&&getComputedStyle(s).visibility!=='hidden').length,deb:r.right>document.documentElement.clientWidth+1,larg:Math.round(r.width)}});
ok(!g.titles,'aucune bulle title dans la plaque');
ok(!g.deb,'la plaque tient dans la page ('+g.larg+' px)');
ok(natives===0,'aucune boîte native');
ok(errs.length===0,'aucune erreur de page'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));
await fin();
console.log(process.exitCode?'\n✗ tvcomptes : des échecs':'\n✓ tvcomptes : tout passe');
