// Toutes les fenêtres de l'app sont celles de la maison : alerte, confirmation,
// question avec champ. Aucune boîte du navigateur, et chaque action attend la réponse.
//   node popups.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8421,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.type()+': '+d.message().slice(0,50));d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
const ouverte=()=>p.evaluate(()=>{const o=document.querySelector('.jda-ov');return o?{cls:o.className,t:o.querySelector('.jda-t').textContent,ok:o.querySelector('.jda-ok').textContent,non:!!o.querySelector('.jda-non'),champ:!!o.querySelector('.jda-in'),focus:document.activeElement.className}:null});
const attendre=async()=>{await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(80)};
const ferme=async()=>{await p.waitForFunction(()=>!document.querySelector('.jda-ov'));};
// Le code source n'appelle plus confirm ni prompt (hors Before 30 et import Notion, à Hichem)
const src=await p.evaluate(async()=>{const t=await (await fetch(location.href)).text();
  return (t.match(/(^|[^.\w])(confirm|prompt)\(/gm)||[]).length});
ok(src<=2,'confirm()/prompt() restants dans la page : '+src+' (Before 30 et Notion seulement)');

const nom=await p.evaluate(()=>{const A=getUserData().accounts;return Object.keys(A).find(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active')});
// Cramer : annuler ne change rien
await p.evaluate(n=>{markAccountBlown(n)},nom);await attendre();
let o=await ouverte();
ok(o&&/err/.test(o.cls)&&o.champ&&o.non&&/Marquer cramé/.test(o.ok),'cramer : une seule fenêtre maison, rouge, avec la raison ('+(o&&o.t)+')');
await p.waitForTimeout(400);await p.screenshot({path:S+'shots/popups_cramer_'+W+'.png'});
await p.keyboard.press('Escape');await ferme();
ok(await p.evaluate(n=>getUserData().accounts[n].state!=='blown',nom),'Échap : le compte n’est pas cramé');
// Cramer pour de bon, avec la raison
await p.evaluate(n=>{markAccountBlown(n)},nom);await attendre();
await p.fill('.jda-in','Revenge trading après le CPI');await p.click('.jda-ok');await ferme();await p.waitForTimeout(200);
const b=await p.evaluate(n=>{const a=getUserData().accounts[n];return [a.state,a.blownReason]},nom);
ok(b[0]==='blown'&&b[1]==='Revenge trading après le CPI','confirmé : cramé, raison gardée sur le compte');
// Restaurer : fenêtre dorée, bouton « Restaurer »
await p.evaluate(n=>{restoreAccount(n)},nom);await attendre();
o=await ouverte();
ok(o&&/\bq\b/.test(o.cls)&&o.ok==='Restaurer'&&o.focus==='jda-ok','restaurer : question dorée, le bouton d’action a le focus');
await p.keyboard.press('Enter');await ferme();await p.waitForTimeout(150);
ok(await p.evaluate(n=>getUserData().accounts[n].state==='active',nom),'Entrée : le compte est restauré');
ok(await p.evaluate(n=>!getUserData().accounts[n].blownReason,nom),'restauré : la raison du cramage part avec lui');
// Annuler la validation d'un challenge, puis « Garder » : rien ne bouge, sa date de validation comprise
const pa=await p.evaluate(()=>{const A=getUserData().accounts;const k=Object.keys(A).find(k=>A[k].phase==='challenge'&&A[k].state==='passed');return {k,d:A[k].passedAt}});
await p.evaluate(k=>{undoChallengePassed(k)},pa.k);await attendre();
o=await ouverte();
ok(o&&o.non&&/Annuler la validation/.test(o.ok),'annuler la validation : une question maison');
await p.click('.jda-non');await ferme();await p.waitForTimeout(150);
const pa2=await p.evaluate(k=>{const a=getUserData().accounts[k];return {s:a.state,d:a.passedAt}},pa.k);
ok(pa2.s==='passed'&&pa2.d===pa.d,'« Garder » : le challenge reste validé, daté du '+pa2.d+' (avant : '+pa.d+')');
// Suppression définitive : le focus est sur Annuler (Entrée n'efface rien par mégarde)
await p.evaluate(n=>{deleteAccountPermanently(n)},nom);await attendre();
o=await ouverte();
ok(o&&o.focus==='jda-non'&&/définitivement/.test(o.ok),'suppression définitive : le focus est sur « Annuler »');
await p.waitForTimeout(400);await p.screenshot({path:S+'shots/popups_suppr_'+W+'.png'});
await p.keyboard.press('Enter');await ferme();
ok(await p.evaluate(n=>!!getUserData().accounts[n],nom),'Entrée sur Annuler : rien n’est supprimé');
// Renommer un cycle de Propfirms : champ prérempli, requis
await p.evaluate(()=>switchView('sim'));await p.waitForTimeout(500);
const cyc=await p.evaluate(()=>{const d=ensureSimShape(getUserData());return d.cycles.liste[0]});
await p.evaluate(id=>{simCycleRenommer(id)},cyc.id);await attendre();
ok(await p.evaluate(v=>document.querySelector('.jda-in').value===v,cyc.nom),'renommer : le nom actuel est dans le champ');
await p.fill('.jda-in','');await p.click('.jda-ok');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!!document.querySelector('.jda-in.vide')),'à vide : le champ se signale, la fenêtre reste');
await p.fill('.jda-in','Cycle d’octobre');await p.keyboard.press('Enter');await ferme();await p.waitForTimeout(300);
ok(await p.evaluate(id=>ensureSimShape(getUserData()).cycles.liste.find(c=>c.id===id).nom==='Cycle d’octobre',cyc.id),'renommé');
// File : deux messages à la suite, un à la fois
await p.evaluate(()=>{jdConfirmer('Supprimer ce truc ?');alert('Après')});await attendre();
ok((await p.evaluate(()=>document.querySelectorAll('.jda-ov').length))===1,'une fenêtre à la fois');
await p.click('.jda-non');await p.waitForTimeout(400);
o=await ouverte();ok(o&&o.t==='Pour info','la suivante arrive ensuite');
await p.click('.jda-ok');await ferme();
// Aucune bulle du navigateur : les title des écrans deviennent des bulles maison (data-tip), même posés plus tard
const bu=await p.evaluate(async()=>{
  const vus={},att=ms=>new Promise(r=>setTimeout(r,ms));
  for(const v of ['home','challenge','funded','fiche','compta-global','compta-mensuel','stats','calendar','goals','risk','payout','sim','comparateur','empire']){
    try{if(v==='challenge'||v==='funded')openPhase(v);else if(v==='fiche'){openPhase('challenge');openAccountPage(Object.keys(getUserData().accounts).find(k=>getUserData().accounts[k].phase==='challenge'))}else switchView(v)}catch(e){}
    await att(600);
    const t=[...document.querySelectorAll('[title]')].filter(e=>e.tagName!=='IFRAME'&&!e.hasAttribute('data-natif'));
    if(t.length)vus[v]=t.slice(0,3).map(e=>e.tagName+':'+e.getAttribute('title'));
    if(v==='fiche')closeAccountPage();
  }
  switchView('dashboard');
  const pts=[...document.querySelectorAll('.account-card .dot[data-tip],.account-card .cpt-cb[data-tip]')].slice(0,3).map(e=>e.getAttribute('data-tip'));
  const b=document.createElement('button');document.body.appendChild(b);b.title='Masquer le menu';
  await att(50);const t1=b.getAttribute('data-tip');
  b.title='Afficher le menu';await att(50);
  const r={vus,pts,t1,t2:b.getAttribute('data-tip'),aria:b.getAttribute('aria-label'),reste:b.hasAttribute('title')};
  b.remove();return r});
ok(!Object.keys(bu.vus).length,'aucun title dans les vues : '+JSON.stringify(bu.vus));
ok(bu.pts.length&&bu.pts.every(t=>/^Séance \d+ · (positive|négative|à zéro|à saisir)$/.test(t)||/^\d+ séances? : \d+ gagnantes?, \d+ perdantes?$/.test(t)),'points des séances des cartes en français : '+bu.pts.join(' | '));
ok(bu.t1==='Masquer le menu'&&bu.t2==='Afficher le menu'&&bu.aria==='Afficher le menu'&&!bu.reste,'un title posé plus tard devient une bulle maison, et la suit : '+JSON.stringify({t1:bu.t1,t2:bu.t2,aria:bu.aria}));
ok(!natives.length,'aucune fenêtre native ('+natives.join(' ; ')+')');
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
