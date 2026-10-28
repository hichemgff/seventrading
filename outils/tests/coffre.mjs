// Le coffre-fort : trésor, compartiments par prop firm, justificatifs, preuve reliée, visionneuse.
import {ouvrir,empireGros,S} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8440,W,H,false);
let natif=0;p.on('dialog',d=>{natif++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK    ':'ÉCHEC ')+m);
await empireGros(p);
const png=fs.readFileSync('factices/apex.png').toString('base64');
await p.evaluate(async png=>{
  window.saveUserData=async d=>{userDataCache=d};
  const b=new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'});
  // Un certificat au montant exact d'un payout Apex : il doit s'y relier tout seul.
  const d=getUserData();const pa=d.accounting.payouts.find(x=>/apex/i.test(x.propfirm)&&Number(x.amount)>0);
  window.__pa=pa.id;
  await handleVaultFiles([new File([b],'certificat-apex.png',{type:'image/png'})]);
  const v=getUserData().vault;v[v.length-1].propfirm='Apex';v[v.length-1].amount=Number(pa.amount);v[v.length-1].date=pa.date;
  switchView('home');
},png);
await p.waitForTimeout(600);
await p.evaluate(()=>switchView('payout'));
await p.waitForTimeout(1000);
const r=await p.evaluate(()=>{const h=document.getElementById('vt-host');const D=vtDonnees(getUserData());return {
  tresor:!!h.querySelector('.vt-tresor .vt-cf'),tot:h.querySelector('.vt-cf-c b').getAttribute('data-v'),
  cps:h.querySelectorAll('.vt-cl-f').length,firmes:D.firmes.length,
  ce:h.querySelectorAll('.vt-vit-r .vt-ce').length,just:h.querySelectorAll('.vt-ce.just').length,
  lie:!!D.pays.find(x=>x.id===window.__pa&&x.doc),docs:h.querySelectorAll('.vt-doc').length,lien:h.querySelectorAll('.vt-lien').length,
  ancien:getComputedStyle(document.getElementById('vault-grid')).display,
  pays:D.pays.length}});
const grad=await p.evaluate(()=>{const v=document.querySelector('#vt-host .vt-sg-v');if(!v)return false;const id=(v.getAttribute('stroke')||'').replace(/^url\(#|\)$/g,'');const g=document.getElementById(id);return !!g&&!!g.closest('#vt-host')});
ok(grad,'les segments du cadran prennent le dégradé de leur propre cadran (même si le tableau de bord en a un)');
ok(r.tresor,'le trésor et son cadran sont là ('+r.tot+')');
ok(r.cps===r.firmes&&r.cps>0,'un compartiment par prop firm ('+r.cps+')');
// Les compartiments en liste : le premier ouvert, un seul à la fois, six payouts puis « Voir les N autres », la preuve.
const cl=await p.evaluate(()=>{const f=[...document.querySelectorAll('#vt-host .vt-cl-f')];const D=vtDonnees(getUserData());
  const vis=e=>!!e&&getComputedStyle(e).display!=='none';
  const r={premier:f[0].classList.contains('ouvert')&&f[0].querySelector('.vt-cl-r').getAttribute('aria-expanded')==='true'&&vis(f[0].querySelector('.vt-cl-d')),
    autres:f.slice(1).every(x=>!vis(x.querySelector('.vt-cl-d'))),
    lignes:f[0].querySelectorAll('.vt-cl-p').length===D.firmes[0].n,
    vues:[...f[0].querySelectorAll('.vt-cl-p')].filter(vis).length,n0:D.firmes[0].n,
    recent:f[0].querySelector('.vt-cl-p b').textContent===a2M(D.firmes[0].pays[D.firmes[0].pays.length-1].v),
    sansVieux:!document.querySelector('#vt-host .vt-cp, #vt-host .vt-cp-mo, #vt-host .vt-cp-k')};
  f[1].querySelector('.vt-cl-r').click();
  r.bascule=!f[0].classList.contains('ouvert')&&f[1].classList.contains('ouvert')&&vis(f[1].querySelector('.vt-cl-d'))&&f[0].querySelector('.vt-cl-r').getAttribute('aria-expanded')==='false';
  f[1].querySelector('.vt-cl-r').click();r.ferme=!document.querySelector('#vt-host .vt-cl-f.ouvert')&&VT_CP.ouvert===null;
  f[0].querySelector('.vt-cl-r').click();
  const plus=f[0].querySelector('.vt-cl-plus');if(plus)plus.click();
  r.tout=[...f[0].querySelectorAll('.vt-cl-p')].filter(vis).length===D.firmes[0].n;
  r.just=f[0].querySelectorAll('.vt-cl-p .vt-sceau').length===D.firmes[0].just;
  r.aj=f[0].querySelectorAll('.vt-cl-p .vt-cl-aj').length===D.firmes[0].n-D.firmes[0].just;
  return r});
ok(cl.premier&&cl.autres,'le premier compartiment est ouvert, les autres fermés');
ok(cl.lignes&&cl.recent&&cl.vues===Math.min(6,cl.n0),'ses payouts, du plus récent ('+cl.vues+' visibles sur '+cl.n0+')');
ok(cl.bascule&&cl.ferme,'un seul compartiment ouvert à la fois, et il se referme');
ok(cl.tout,'« Voir les N autres » montre tous les payouts');
ok(cl.just&&cl.aj,'chaque payout : la lentille de sa preuve ou « Ajouter la preuve »');
ok(cl.sansVieux,'plus de cartes, de mini-graphique ni de grille de chiffres');
await p.evaluate(()=>{const e=document.querySelector('#vt-host .vt-cps');e.scrollIntoView();window.scrollBy(0,-120)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/coffre_liste_'+W+'.png'});
ok(r.ce>0,'la vitrine montre les certificats ('+r.ce+')');
const mo=await p.evaluate(()=>{const h=document.getElementById('vt-host');const D=vtDonnees(getUserData());const f=todayISO().slice(0,7);
  const ks=new Set(D.pays.map(x=>x.date.slice(0,7)));let n=0;for(let i=0;i<12;i++){const d=new Date(f+'-15');d.setMonth(d.getMonth()-i);if(ks.has(d.toISOString().slice(0,7)))n++}
  return {col:h.querySelectorAll('.vt-mb').length,pleins:h.querySelectorAll('.vt-mb:not(.vide)').length,n}});
ok(mo.col===12&&mo.pleins===mo.n,'mois par mois : 12 colonnes, '+mo.pleins+' mois payés');
ok(r.lie&&r.just===1&&r.lien===1,'le certificat se relie tout seul au payout de même montant');
ok(r.docs===1,'le justificatif a sa carte');
ok(r.ancien==='none','l’ancienne grille est cachée');
await p.screenshot({path:S+'shots/coffre_'+W+'.png'});
// La visionneuse : s'ouvre depuis le sceau, se ferme avec Échap.
await p.evaluate(()=>document.querySelector('.vt-ce.just .vt-sceau').click());await p.waitForTimeout(500);
ok(await p.evaluate(()=>!!document.querySelector('.vt-vue.on img')),'le sceau ouvre la preuve dans la visionneuse');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.querySelector('.vt-vue')),'Échap ferme la visionneuse');
// La lentille d'un payout du compartiment ouvre la même preuve.
await p.evaluate(()=>{const f=[...document.querySelectorAll('#vt-host .vt-cl-f')].find(x=>x.querySelector('.vt-cl-p .vt-sceau'));
  if(!f.classList.contains('ouvert'))f.querySelector('.vt-cl-r').click();f.querySelector('.vt-cl-p .vt-sceau').click()});await p.waitForTimeout(500);
ok(await p.evaluate(()=>!!document.querySelector('.vt-vue.on img')),'la lentille du compartiment ouvre la preuve');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
// Modifier le montant : la carte suit, le lien tombe s'il ne correspond plus.
await p.evaluate(()=>{const i=document.querySelector('.vt-doc .vt-amt input');i.value='1';i.dispatchEvent(new Event('change'))});await p.waitForTimeout(600);
ok(await p.evaluate(()=>getUserData().vault.slice(-1)[0].amount===1&&!document.querySelector('.vt-ce.just')),'un autre montant défait le lien automatique');
// Un fichier lâché sur la page entre au coffre.
const n0=await p.evaluate(()=>getUserData().vault.length);
await p.evaluate(async png=>{
  const b=new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'});
  const dt=new DataTransfer();dt.items.add(new File([b],'virement.png',{type:'image/png'}));
  const el=document.querySelector('.vt-cps');for(const t of ['dragenter','dragover','drop'])el.dispatchEvent(new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:dt}));
},png);await p.waitForTimeout(800);
ok(await p.evaluate(n=>getUserData().vault.length===n+1,n0),'un fichier lâché sur la page entre au coffre');
// « Ce qu'elle t'a coûté » : le journal de la firme dans la comptabilité.
const cpt=await p.evaluate(()=>{const f=document.querySelector('#vt-host .vt-cl-f');const nom=f.getAttribute('data-f');
  f.querySelector('.vt-cl-cs .vt-cl-lien').click();
  return {vue:!!document.querySelector('#view-compta-global.active')&&typeof CP!=='undefined'&&CP.vue==='j',firme:typeof CP!=='undefined'&&CP.g.firme===cpCle(nom)}});
await p.waitForTimeout(400);
ok(cpt.vue&&cpt.firme,'le lien du compartiment ouvre le journal de la firme dans la comptabilité');
await p.evaluate(()=>switchView('payout'));await p.waitForTimeout(500);
// Pas de payout : le trésor le dit, sans casser la page.
await p.evaluate(()=>{const d=getUserData();d.accounting.payouts=[];renderVault()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!document.querySelector('.vt-tresor .vt-vide')&&!document.querySelector('.vt-cl-f')),'sans payout : le coffre attend, pas de compartiment');
ok(natif===0,'aucune boîte native');
console.log(errs.join('\n')||'NO ERRORS');
await fin();
