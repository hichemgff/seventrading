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
  lie:!!D.pays.find(x=>x.id===window.__pa&&x.doc),docs:h.querySelectorAll('.vt-doc').length,lien:h.querySelectorAll('.vt-docs .vt-doc[data-etat=preuve]').length,
  ancien:getComputedStyle(document.getElementById('vault-grid')).display,
  pays:D.pays.length}});
const grad=await p.evaluate(()=>{const v=document.querySelector('#vt-host .vt-sg-v');if(!v)return false;const id=(v.getAttribute('stroke')||'').replace(/^url\(#|\)$/g,'');const g=document.getElementById(id);return !!g&&!!g.closest('#vt-host')});
ok(grad,'les segments du cadran prennent le dégradé de leur propre cadran (même si le tableau de bord en a un)');
ok(r.tresor,'le trésor et son cadran sont là ('+r.tot+')');
ok(r.cps===r.firmes&&r.cps>0,'un compartiment par prop firm ('+r.cps+')');
// Les compartiments en liste : le premier ouvert, un seul à la fois, six payouts puis « Voir les N autres », la preuve.
const cl=await p.evaluate(()=>{const f=[...document.querySelectorAll('#vt-host .vt-cl-f')];const D=vtDonnees(getUserData());
  const vis=e=>!!e&&getComputedStyle(e).display!=='none';
  const aucun=f.every(x=>!x.classList.contains('ouvert')&&!vis(x.querySelector('.vt-cl-d')));
  const o=D.firmes[0], l14=o.pays.slice(-(o.n>12?11:o.n));
  const lent=f[0].querySelectorAll('.vt-cl-ls .vt-ln').length===l14.length&&f[0].querySelectorAll('.vt-cl-ls .vt-ln.j').length===l14.filter(p=>p.doc).length;
  f[0].querySelector('.vt-cl-r').click();
  const cs=getComputedStyle(f[0]);
  const r={premier:aucun&&f[0].classList.contains('ouvert')&&f[0].querySelector('.vt-cl-r').getAttribute('aria-expanded')==='true'&&vis(f[0].querySelector('.vt-cl-d'))
      &&f[0].getBoundingClientRect().width>=f[0].parentNode.getBoundingClientRect().width-2,lent:lent,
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
ok(cl.lent,'une lentille par payout (les 12 derniers au plus), pleine quand la preuve est rangée');
ok(cl.premier&&cl.autres,'aucun compartiment ouvert au départ ; un clic ouvre le premier sur toute la largeur, les autres restent fermés');
ok(cl.lignes&&cl.recent&&cl.vues===Math.min(6,cl.n0),'ses payouts, du plus récent ('+cl.vues+' visibles sur '+cl.n0+')');
ok(cl.bascule&&cl.ferme,'un seul compartiment ouvert à la fois, et il se referme');
ok(cl.tout,'« Voir les N autres » montre tous les payouts');
ok(cl.just&&cl.aj,'chaque payout : la lentille de sa preuve ou « Ajouter la preuve »');
ok(cl.sansVieux,'plus les anciennes cartes chargées (mini-graphique des 12 mois, grille de chiffres)');
await p.evaluate(()=>{const e=document.querySelector('#vt-host .vt-cps');e.scrollIntoView();window.scrollBy(0,-120)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/coffre_liste_'+W+'.png'});
ok(r.ce>0,'la vitrine montre les certificats ('+r.ce+')');
const mo=await p.evaluate(()=>{const h=document.getElementById('vt-host');const D=vtDonnees(getUserData());const f=todayISO().slice(0,7);
  const ks=new Set(D.pays.map(x=>x.date.slice(0,7)));let n=0;for(let i=0;i<12;i++){const d=new Date(f+'-15');d.setMonth(d.getMonth()-i);if(ks.has(d.toISOString().slice(0,7)))n++}
  return {col:h.querySelectorAll('.vt-mb').length,pleins:h.querySelectorAll('.vt-mb:not(.vide)').length,n}});
ok(mo.col===12&&mo.pleins===mo.n,'mois par mois : 12 colonnes, '+mo.pleins+' mois payés');
ok(r.lie&&r.just===1&&r.lien===1,'le certificat se relie tout seul au payout de même montant');
ok(r.docs===1,'le justificatif a sa ligne');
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
// Les justificatifs en liste : aucun champ du navigateur (ni date, ni nombre, ni liste de choix), la fiche d'un document.
ok(await p.evaluate(()=>!document.querySelector('#vt-host .vt-docs :is(input,select,datalist,[list])')),'les cartes des justificatifs n’ont aucun champ du navigateur');
await p.evaluate(()=>document.querySelector('#vt-host .vt-doc').click());await p.waitForTimeout(500);
const fi=await p.evaluate(()=>{const o=document.querySelector('.vt-fi.on');if(!o)return null;
  return {natif:!!o.querySelector('input[type=date],input[type=number],select,datalist,[list]'),
    type:(o.querySelector('#vt-fi-ty [aria-checked=true]')||{}).textContent,firme:(o.querySelector('#vt-fi-f .on')||{}).textContent,
    montant:o.querySelector('#vt-fi-m').value,jour:(o.querySelector('.vt-fi-j.on')||{}).textContent,
    lien:(o.querySelector('#vt-fi-ls .vt-fi-o.on')||{}).textContent||'',focus:document.activeElement&&!!document.activeElement.closest('.vt-fi')}});
ok(fi&&!fi.natif&&fi.focus,'la carte ouvre la fiche du document : des choix maison, le focus dedans');
// (la firme sous son nom officiel au comparateur : « Apex » se lit « Apex Trader Funding », firmes.mjs)
ok(fi&&fi.type==='Preuve d’un payout'&&fi.firme==='Apex Trader Funding'&&+fi.montant>0&&+fi.jour>0&&/même montant/.test(fi.lien),'la fiche reprend le document : preuve, Apex Trader Funding, '+(fi&&fi.montant)+', le '+(fi&&fi.jour)+', relié (même montant)');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.querySelector('.vt-fi')),'Échap ferme la fiche sans rien changer');
// Un autre montant dans la fiche : le lien automatique tombe (comme avant avec le champ de la carte).
await p.evaluate(()=>document.querySelector('#vt-host .vt-doc').click());await p.waitForTimeout(500);
await p.fill('#vt-fi-m','1');await p.waitForTimeout(150);
ok(await p.evaluate(()=>/Aucun/.test((document.querySelector('#vt-fi-ls .vt-fi-o.on')||{}).textContent||'')&&!!document.querySelector('#vt-fi-ls .vt-fi-lien')),'un autre montant : plus de payout au même montant, la fiche propose de l’ajouter au registre');
await p.evaluate(()=>{const j=[...document.querySelectorAll('.vt-fi-j')].find(b=>b.textContent.trim()==='3');j.click()});
await p.evaluate(()=>document.querySelector('.vt-fi-b.ok').click());await p.waitForTimeout(700);
const ap=await p.evaluate(()=>{const d=getUserData().vault.slice(-1)[0];return {amount:d.amount,jour:d.date.slice(8,10),payout:d.payout||'',just:!!document.querySelector('.vt-ce.just'),
  etat:((document.querySelector('#vt-host .vt-doc .vt-det')||{getAttribute:()=>''}).getAttribute('data-tip')||'')}});
ok(ap.amount===1&&ap.jour==='03'&&!ap.payout&&!ap.just&&/Aucun payout à ce montant/.test(ap.etat),'Enregistrer : 1 $, le 3, le lien automatique défait (« '+ap.etat+' »)');
// Le filtre : Factures n'a rien, À compléter montre le document sans payout.
await p.evaluate(()=>[...document.querySelectorAll('#vt-host .vt-docs .vt-seg button')].find(b=>/Factures/.test(b.textContent)).click());await p.waitForTimeout(300);
const fl1=await p.evaluate(()=>({n:document.querySelectorAll('#vt-host .vt-doc').length,vide:!!document.querySelector('#vt-host .vt-docs .vt-dvide')}));
await p.evaluate(()=>[...document.querySelectorAll('#vt-host .vt-docs .vt-seg button')].find(b=>/compléter/.test(b.textContent)).click());await p.waitForTimeout(300);
const fl2=await p.evaluate(()=>({n:document.querySelectorAll('#vt-host .vt-doc').length,on:(document.querySelector('#vt-host .vt-seg [aria-checked=true]')||{}).textContent||''}));
ok(fl1.n===0&&fl1.vide&&fl2.n===1&&/compléter/.test(fl2.on),'le filtre : Factures (vide), À compléter (1)');
await p.evaluate(()=>[...document.querySelectorAll('#vt-host .vt-docs .vt-seg button')].find(b=>/Tous/.test(b.textContent)).click());await p.waitForTimeout(300);
// « Aucun de ces payouts » : le document reste un justificatif, le lien automatique ne le reprend plus.
await p.evaluate(()=>document.querySelector('#vt-host .vt-doc').click());await p.waitForTimeout(500);
await p.fill('#vt-fi-m',String(await p.evaluate(()=>Number(getUserData().accounting.payouts.find(x=>x.id===window.__pa).amount))));await p.waitForTimeout(150);
const re=await p.evaluate(()=>/même montant/.test((document.querySelector('#vt-fi-ls .vt-fi-o.on')||{}).textContent||''));
await p.evaluate(()=>[...document.querySelectorAll('#vt-fi-ls .vt-fi-o')].find(b=>/Aucun/.test(b.textContent)).click());
await p.evaluate(()=>document.querySelector('.vt-fi-b.ok').click());await p.waitForTimeout(700);
const au=await p.evaluate(()=>({payout:getUserData().vault.slice(-1)[0].payout,just:!!document.querySelector('.vt-ce.just'),etat:((document.querySelector('#vt-host .vt-doc .vt-det')||{getAttribute:()=>''}).getAttribute('data-tip')||'')}));
ok(re&&au.payout==='aucun'&&!au.just&&/^Justificatif/.test(au.etat),'le bon montant retrouve son payout ; « Aucun de ces payouts » le garde libre (« '+au.etat+' »)');
// « l'ajouter au registre » : un payout entre au registre, le document en est la preuve.
const nP=await p.evaluate(()=>getUserData().accounting.payouts.length);
await p.evaluate(()=>document.querySelector('#vt-host .vt-doc').click());await p.waitForTimeout(500);
await p.fill('#vt-fi-m','4321');await p.waitForTimeout(150);
await p.evaluate(()=>document.querySelector('#vt-fi-ls .vt-fi-lien').click());await p.waitForTimeout(800);
const reg=await p.evaluate(n=>{const d=getUserData(),v=d.vault.slice(-1)[0],q=d.accounting.payouts.find(x=>x.id===v.payout);
  return {n:d.accounting.payouts.length===n+1,q:!!q&&Number(q.amount)===4321&&/apex/i.test(q.propfirm),etat:((document.querySelector('#vt-host .vt-doc .vt-det')||{getAttribute:()=>''}).getAttribute('data-tip')||'')}},nP);
ok(reg.n&&reg.q&&/Preuve du payout/.test(reg.etat),'« l’ajouter au registre » : le payout de 4 321 $ entre au registre, relié (« '+reg.etat+' »)');
await p.evaluate(()=>{const d=getUserData(),v=d.vault.slice(-1)[0];d.accounting.payouts=d.accounting.payouts.filter(x=>x.id!==v.payout);delete v.payout;v.amount=1;renderVault()});
await p.waitForTimeout(500);
await p.evaluate(()=>{const e=document.querySelector('#vt-host .vt-docs');e.scrollIntoView();window.scrollBy(0,-120)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/coffre_docs_'+W+'.png'});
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
  return {vue:!!document.querySelector('#view-compta-global.active')&&typeof CP!=='undefined'&&CP.vue==='j',firme:typeof CP!=='undefined'&&CP.g.firme===(typeof cpFirmeCle==='function'?cpFirmeCle:cpCle)(nom)}});
await p.waitForTimeout(400);
ok(cpt.vue&&cpt.firme,'le lien du compartiment ouvre le journal de la firme dans la comptabilité');
await p.evaluate(()=>switchView('payout'));await p.waitForTimeout(500);
// Pas de payout : le trésor le dit, sans casser la page.
await p.evaluate(()=>{const d=getUserData();d.accounting.payouts=[];renderVault()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!document.querySelector('.vt-tresor .vt-vide')&&!document.querySelector('.vt-cl-f')),'sans payout : le coffre attend, pas de compartiment');
ok(natif===0,'aucune boîte native');
console.log(errs.join('\n')||'NO ERRORS');
await fin();
