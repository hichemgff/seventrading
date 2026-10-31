// L'argent en mode Swing (outils/swing/sw-argent.js, 18 octobre 2026) : la comptabilité filtrée par mode (Tout · Scalping ·
// Swing : la vue d'ensemble, Mois par mois, le Journal, son CSV ; les chiffres recalculés ici à part, ligne par ligne), le
// sélecteur à la souris et au clavier, ses défauts par mode et le choix retenu, la note des lignes sans mode et le journal
// « Lignes sans mode », la feuille « Modifier » et son mode (lecture seule quand la ligne nomme un compte ; sinon Scalping ·
// Swing · Aucun, enregistré avec la feuille, abandon confirmé), une ligne ajoutée en mode Swing, le bilan (son mode, ses
// lignes, ses justificatifs, sa période qui le dit), le coffre-fort (le trésor, la vitrine, les compartiments, les
// justificatifs tous là), un membre sans swing (exactement l'ancienne page), le téléphone ; rien de natif, aucun title,
// rien qui déborde, aucune erreur de page.
//   node swargent.mjs [1440 900]      (et 390 844, 360 740)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),tel=W<700;
const {p,errs,fin}=await ouvrir(8571,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
let nOk=0,nKo=0;
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(c)nOk++;else{nKo++;process.exitCode=1}};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,plein)=>p.screenshot({path:S+'shots/swa_'+n+'_'+W+'.png',fullPage:!!plein});
const pause=async(ms=320)=>{await p.waitForTimeout(ms)};
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
// En plus pour ce test : deux challenges validés (un en swing, un en scalping, sans ligne d'achat) pour la vitrine et
// « Ajoute tes dépenses passées », deux justificatifs au coffre (la preuve du payout TPT, celle du payout MFF).
await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts;
  A['SWP-1-C']={propFirm:'Topstep',size:50000,phase:'challenge',state:'passed',passedAt:'2026-10-10',createdAt:'2026-09-28',drawdown:2000,ddType:'eod',mode:'swing',displayName:'Topstep 50K',
    challenge:{target:3000,days:[{date:'2026-10-02',pl:1800,status:'positive',notes:'',sessions:[],score:3},{date:'2026-10-09',pl:1400,status:'positive',notes:'',sessions:[],score:3}]},funded:{target:250,days:[]}};
  A['LUC-2-C']={propFirm:'Lucid',size:25000,phase:'challenge',state:'passed',passedAt:'2026-09-30',createdAt:'2026-09-14',drawdown:1000,ddType:'eod',mode:'scalping',displayName:'Lucid 25K',
    challenge:{target:1250,days:[{date:'2026-09-20',pl:900,status:'positive',notes:'',sessions:[],score:3},{date:'2026-09-29',pl:500,status:'positive',notes:'',sessions:[],score:3}]},funded:{target:250,days:[]}};
  d.vault=(d.vault||[]).concat([
    {id:'v1',name:'certificat-tpt.pdf',type:'application/pdf',size:120000,added:'2026-10-09',date:'2026-10-09',propfirm:'Take Profit Trader',account:'',amount:900},
    {id:'v2',name:'virement-mff.png',type:'image/png',size:80000,added:'2026-09-26',date:'2026-09-26',propfirm:'MyFundedFutures',account:'',amount:500}]);
  try{localStorage.removeItem('jd-swa')}catch(_){}
  swaLire();
});

// ═══ 0. Les chiffres attendus, recalculés ici à part (le mode de chaque compte, la ligne qui suit le sien) ═══
const EXP=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts,nom={};
  Object.keys(A).forEach(k=>{nom[String(A[k].displayName||k).toLowerCase()]=k;nom[k.toLowerCase()]=k});
  const cote=r=>{const k=nom[String(r.account||'').trim().toLowerCase()];if(k){const m=A[k].mode||'scalping';return m==='deux'?['scalping','swing']:[m]}return r.mode?[r.mode]:[]};
  const dans=(r,m)=>m==='tout'||cote(r).indexOf(m)>=0;
  const somme=(L,c)=>L.reduce((s,r)=>s+(+r[c]||0),0), R={};
  ['tout','scalping','swing'].forEach(m=>{
    const E=d.accounting.expenses.filter(r=>dans(r,m)),P=d.accounting.payouts.filter(r=>dans(r,m));
    const mo=k=>r=>String(r.date).slice(0,7)===k;
    R[m]={e:E.map(r=>r.id).sort(),p:P.map(r=>r.id).sort(),dep:somme(E,'price'),pay:somme(P,'amount'),
      oct:somme(P.filter(mo('2026-10')),'amount')-somme(E.filter(mo('2026-10')),'price'),sep:somme(P.filter(mo('2026-09')),'amount')-somme(E.filter(mo('2026-09')),'price'),
      firmes:new Set(E.concat(P).map(r=>firmKey(r.propfirm)||'_')).size,mois:new Set(E.concat(P).map(r=>String(r.date).slice(0,7))).size,
      sans:d.accounting.expenses.concat(d.accounting.payouts).filter(r=>!cote(r).length).map(r=>r.id)};
    R[m].net=R[m].pay-R[m].dep;
    R[m].fmt={net:cpM(R[m].net,true),pay:cpM(R[m].pay),dep:cpM(R[m].dep),oct:cpM(R[m].oct,true),gNet:chFmt(R[m].net),mNet:chFmt(R[m].oct)};
    // le net de chaque prop firm (payouts − dépenses), du meilleur au moins bon : l'ordre des cartes
    const F={};E.forEach(r=>{const k=firmKey(r.propfirm)||'_';F[k]=(F[k]||0)-(+r.price||0)});P.forEach(r=>{const k=firmKey(r.propfirm)||'_';F[k]=(F[k]||0)+(+r.amount||0)});
    R[m].fNets=Object.values(F).sort((a,b)=>b-a).map(v=>cpM(v,true));
    const dl=R[m].oct-R[m].sep;R[m].fmt.cmp=(dl>=0?'▲ ':'▼ ')+cpM(Math.abs(dl));
  });
  return R;
});
ok(EXP.swing.e.join()==='x1,x2,x3,x4,x5,x9'&&EXP.swing.p.join()==='y2,y3','le Swing (recalculé à part) : x1, x2, x3, x4, x5, x9 et y2, y3');
ok(EXP.scalping.e.join()==='x2,x3,x6,x7'&&EXP.scalping.p.join()==='y1','le Scalping : x2, x3, x6, x7 et y1');
ok(EXP.tout.e.length===9&&EXP.tout.p.length===3&&EXP.swing.sans.join()==='x8','Tout : tout ; x8 n’est d’aucun mode');
const m0=await p.evaluate(()=>{
  const f={};['scalping','swing'].forEach(m=>{const F=jdFiltreLignes(m),d=getUserData();f[m]=d.accounting.expenses.filter(F).map(r=>r.id).sort().join()+'|'+d.accounting.payouts.filter(F).map(r=>r.id).sort().join()});
  return {f,a:jdASwing(),actif:swaActif()}});
ok(m0.a&&m0.actif&&m0.f.swing===EXP.swing.e.join()+'|'+EXP.swing.p.join()&&m0.f.scalping===EXP.scalping.e.join()+'|'+EXP.scalping.p.join(),'jdFiltreLignes rend les mêmes lignes ; le membre a le swing');

// Lit la vue d'ensemble affichée.
const lireG=()=>p.evaluate(()=>{
  const g=document.getElementById('cp-g'), q=s=>g.querySelector(s), tx=s=>(q(s)||{}).textContent||'';
  const seg=[...g.querySelectorAll('.cp-barre .swa-seg [role=radio]')];
  return {seg:seg.map(b=>b.textContent.trim()+':'+b.getAttribute('aria-checked')).join('|'),net:tx('.cp-net'),
    tu:[...g.querySelectorAll('.cp-tu .cp-tu-v')].map(x=>x.textContent.trim()),nF:tx('.cp-duo-f .cp-st span'),
    op1:tx('.cp-ops .cpj-r .cpj-t b'),sans:tx('.swa-sans span'),voir:tx('.swa-sans .swa-lien'),
    passe:!!q('.cp-passe'),passeN:tx('.cp-passe .cp-pa-t em'),apres:!!(q('.cp-barre+.swa-sans')||!q('.swa-sans')),
    fNets:[...g.querySelectorAll('.cp-f .cp-f-n')].map(x=>x.textContent),graphe:tx('#g-chart .ch-foot b'),
    bouge:seg.length?seg[0].parentElement.previousElementSibling&&seg[0].parentElement.previousElementSibling.classList.contains('cp-vue'):false}});

// ═══ 1. La vue d'ensemble en mode Swing : Swing par défaut ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('compta-global')});await pause(1500);
let g=await lireG();
ok(g.seg==='Tout:false|Scalping:false|Swing:true'&&g.bouge,'en mode Swing, la barre a « Tout · Scalping · Swing », Swing coché, juste après la vue');
ok(g.net===EXP.swing.fmt.net,'Swing : le bilan net '+g.net+' = '+EXP.swing.fmt.net+' (payouts '+EXP.swing.pay+' − dépenses '+EXP.swing.dep+')');
ok(g.tu[0]===EXP.swing.fmt.pay&&g.tu[1]===EXP.swing.fmt.dep,'Swing : payouts reçus '+g.tu[0]+', dépenses '+g.tu[1]);
ok(g.nF===EXP.swing.firmes+' firmes','Swing : '+g.nF+' (recalculé : '+EXP.swing.firmes+')');
ok(g.fNets.length&&g.fNets.join('|')===EXP.swing.fNets.slice(0,g.fNets.length).join('|'),'Swing : les nets des prop firms, dans l’ordre ('+g.fNets.join(', ')+')');
ok(g.graphe===EXP.swing.fmt.gNet,'Swing : le graphique finit sur le net cumulé du swing ('+g.graphe+')');
ok(/Tradeify 50K/.test(g.op1),'Swing : la dernière opération est le payout Tradeify du 15 oct. (« '+g.op1+' »)');
ok(g.sans==='1 ligne sans compte n’est que dans « Tout »'&&g.voir==='La voir'&&g.apres,'la note discrète : « '+g.sans+' » · '+g.voir);
ok(g.passe&&g.passeN==='1','« Ajoute tes dépenses passées » : 1 compte du swing sans ligne d’achat (le Topstep 50K validé), pas celui du scalping');
await shot('g_swing');
// Scalping, puis Tout, à la souris
await p.click('#cp-g .swa-seg [data-swam=scalping]');await pause(1150);
g=await lireG();
ok(g.seg==='Tout:false|Scalping:true|Swing:false'&&g.net===EXP.scalping.fmt.net&&g.tu[0]===EXP.scalping.fmt.pay&&g.tu[1]===EXP.scalping.fmt.dep,
  'Scalping à la souris : net '+g.net+', payouts '+g.tu[0]+', dépenses '+g.tu[1]);
ok(g.nF===EXP.scalping.firmes+' firmes'&&/Lucid/.test(g.op1)&&g.sans&&g.passeN==='1','Scalping : '+g.nF+', la dernière opération est le Lucid 50K, le Lucid 25K sans ligne d’achat');
ok(g.fNets.join('|')===EXP.scalping.fNets.slice(0,g.fNets.length).join('|')&&g.graphe===EXP.scalping.fmt.gNet,'Scalping : les nets des prop firms ('+g.fNets.join(', ')+'), le graphique ('+g.graphe+')');
const f1=await p.evaluate(()=>document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#cp-g .swa-seg')?document.activeElement.textContent.trim():'');
ok(f1==='Scalping','le focus reste sur le choix (« '+f1+' »)');
await p.click('#cp-g .swa-seg [data-swam=tout]');await pause(1150);
g=await lireG();
ok(g.seg==='Tout:true|Scalping:false|Swing:false'&&g.net===EXP.tout.fmt.net&&g.tu[0]===EXP.tout.fmt.pay&&g.tu[1]===EXP.tout.fmt.dep&&!g.sans,
  'Tout : net '+g.net+', payouts '+g.tu[0]+', dépenses '+g.tu[1]+', plus de note');
ok(g.nF===EXP.tout.firmes+' firmes'&&g.passeN==='2','Tout : '+g.nF+', les 2 comptes sans ligne d’achat');
ok(g.fNets.join('|')===EXP.tout.fNets.slice(0,g.fNets.length).join('|')&&g.graphe===EXP.tout.fmt.gNet,'Tout : les nets des prop firms ('+g.fNets.join(', ')+'), le graphique ('+g.graphe+')');
// Au clavier : ← → Début Fin, le focus suit
await p.focus('#cp-g .swa-seg [aria-checked=true]');
await p.keyboard.press('ArrowRight');await pause(1150);
let k1=await p.evaluate(()=>({c:(document.querySelector('#cp-g .swa-seg [aria-checked=true]')||{}).textContent,f:document.activeElement&&document.activeElement.textContent.trim(),net:document.querySelector('#cp-g .cp-net').textContent}));
ok(k1.c==='Scalping'&&k1.f==='Scalping'&&k1.net===EXP.scalping.fmt.net,'→ : Scalping, le focus suit, '+k1.net);
await p.keyboard.press('End');await pause(1150);
k1=await p.evaluate(()=>({c:(document.querySelector('#cp-g .swa-seg [aria-checked=true]')||{}).textContent,f:document.activeElement&&document.activeElement.textContent.trim(),net:document.querySelector('#cp-g .cp-net').textContent}));
ok(k1.c==='Swing'&&k1.f==='Swing'&&k1.net===EXP.swing.fmt.net,'Fin : Swing, '+k1.net);
await p.keyboard.press('Home');await pause(450);
k1=await p.evaluate(()=>({c:(document.querySelector('#cp-g .swa-seg [aria-checked=true]')||{}).textContent,f:document.activeElement&&document.activeElement.textContent.trim()}));
ok(k1.c==='Tout'&&k1.f==='Tout','Début : Tout');
await p.keyboard.press('ArrowLeft');await pause(300);
ok(await p.evaluate(()=>(document.querySelector('#cp-g .swa-seg [aria-checked=true]')||{}).textContent==='Tout'),'← sur le premier choix : rien ne bouge');

// ═══ 2. Le choix retenu, pour chaque mode ═══
await p.click('#cp-g .swa-seg [data-swam=scalping]');await pause(400);
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});switchView('compta-global')});await pause(900);
g=await lireG();
const ls1=await p.evaluate(()=>localStorage.getItem('jd-swa'));
ok(g.seg==='Tout:true|Scalping:false|Swing:false'&&g.net===EXP.tout.fmt.net,'en mode Scalping, Tout par défaut (le membre a le swing : le sélecteur est là)');
await p.click('#cp-g .swa-seg [data-swam=swing]');await pause(400);
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('compta-global')});await pause(900);
g=await lireG();
const ls2=await p.evaluate(()=>{const a=localStorage.getItem('jd-swa');SWA.ch={cpta:{},coffre:{}};swaLire();return {a,sw:SWA.ch.cpta.swing,sc:SWA.ch.cpta.scalping}});
ok(g.seg==='Tout:false|Scalping:true|Swing:false'&&JSON.parse(ls1).cpta.swing==='scalping'&&ls2.sw==='scalping'&&ls2.sc==='swing',
  'retenu pour chaque mode (jd-swa : '+ls2.a+') : de retour en mode Swing, Scalping (le choix d’avant)');
await p.click('#cp-g .swa-seg [data-swam=swing]');await pause(400);

// ═══ 3. Mois par mois ═══
await p.evaluate(()=>cpVue('m'));await pause(1200);
const lireM=()=>p.evaluate(()=>{const m=document.getElementById('cp-m'),tx=s=>(m.querySelector(s)||{}).textContent||'';
  return {seg:(m.querySelector('.swa-seg [aria-checked=true]')||{}).textContent,net:tx('.cp-net'),cmp:tx('.cp-cmp').replace(/\s*vs.*/,'').trim(),mois:m.querySelectorAll('.cp-mo').length,
    op:[...m.querySelectorAll('.cp-ops .cpj-r')].length,sans:tx('.swa-sans span'),sous:tx('.cp-sous'),graphe:tx('#m-chart .ch-foot b')}});
let mm=await lireM();
ok(mm.seg==='Swing'&&mm.net===EXP.swing.fmt.oct&&mm.cmp===EXP.swing.fmt.cmp,'Mois par mois, octobre en Swing : '+mm.net+' ('+mm.cmp+' vs septembre ; recalculé '+EXP.swing.fmt.oct+', '+EXP.swing.fmt.cmp+')');
ok(mm.graphe===EXP.swing.fmt.mNet,'le graphique jour par jour finit sur le net d’octobre du swing ('+mm.graphe+')');
ok(mm.mois===EXP.swing.mois&&/1 dépense · 2 payouts/.test(mm.sous)&&mm.sans,'le rail : '+mm.mois+' mois du swing ; « '+mm.sous+' » ; la note (la ligne sans mode d’octobre)');
await shot('m_swing');
await p.click('#cp-m .swa-seg [data-swam=scalping]');await pause(1150);
mm=await lireM();
ok(mm.seg==='Scalping'&&mm.net===EXP.scalping.fmt.oct&&mm.cmp===EXP.scalping.fmt.cmp&&mm.mois===EXP.scalping.mois,'octobre en Scalping : '+mm.net+' ('+mm.cmp+'), '+mm.mois+' mois');
const fM=await p.evaluate(()=>document.activeElement&&document.activeElement.closest&&!!document.activeElement.closest('#cp-m .swa-seg'));
ok(fM,'le focus reste sur le sélecteur du mois');
await p.click('#cp-m .swa-seg [data-swam=tout]');await pause(1150);
mm=await lireM();
ok(mm.net===EXP.tout.fmt.oct&&mm.cmp===EXP.tout.fmt.cmp&&!mm.sans,'octobre dans Tout : '+mm.net+' ('+mm.cmp+')');
await p.click('#cp-m .swa-seg [data-swam=swing]');await pause(400);

// ═══ 4. Le journal : ses lignes, ses mois, la recherche, ses firmes, son CSV ═══
await p.evaluate(()=>{CP.g.per='tout';cpVue('j')});await pause(1000);
const lireJ=()=>p.evaluate(()=>{const j=document.getElementById('cp-j-g');
  return {som:(j.querySelector('.cpj-som')||{}).textContent,lignes:[...j.querySelectorAll('.cpj-r')].map(b=>b.dataset.id),
    mois:[...j.querySelectorAll('.cpj-m')].map(m=>m.textContent),seg:(document.querySelector('#cp-g .swa-seg [aria-checked=true]')||{}).textContent,
    puce:!!j.querySelector('.swa-jp'),onglets:[...j.querySelectorAll('[data-slot=seg] button')].map(b=>b.textContent)}});
let jj=await lireJ();
ok(jj.seg==='Swing'&&jj.som==='6 dépenses · $833.00 · toutes périodes'&&jj.onglets.join('|')==='Dépenses6|Payouts2','le journal en Swing : « '+jj.som+' », onglets '+jj.onglets.join(' · '));
ok(jj.lignes.length===5&&jj.mois.length===4&&/Août 2026\s*3 dépenses · \$484\.00/.test(jj.mois.join('|')),'5 lignes (le lot Apex ×2), 4 mois : '+jj.mois.join(' | '));
await shot('j_swing');
await p.evaluate(()=>cpOnglet('g','pay'));await pause(300);
jj=await lireJ();
ok(jj.som==='2 payouts · $1,620.00 reçus · toutes périodes'&&jj.lignes.length===2,'les payouts du swing : « '+jj.som+' »');
await p.evaluate(()=>cpOnglet('g','dep'));await pause(300);
await p.fill('#cp-j-g .cp-q input','Topstep');await pause(500);
jj=await lireJ();
ok(jj.lignes.join()==='x5'&&/1 dépense/.test(jj.som),'la recherche « Topstep » : le Topstep 100K seul ('+jj.som+')');
const qf=await p.evaluate(()=>document.activeElement&&document.activeElement.matches('#cp-j-g .cp-q input'));
ok(qf,'la recherche garde la main');
await p.fill('#cp-j-g .cp-q input','');await pause(500);
await p.click('#cp-j-g .cpj-fb');await pause(300);
const menu=await p.evaluate(()=>[...document.querySelectorAll('#cp-stm button')].map(b=>b.textContent.replace(/\d+$/,'').trim()));
ok(menu.length===EXP.swing.firmes+1&&!menu.some(t=>/Lucid|MyFunded/.test(t)),'la liste des firmes : celles du swing seulement ('+menu.join(', ')+')');
await p.keyboard.press('Escape');await pause(200);
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>cpCsv('g'))]);
const csv=fs.readFileSync(await dl.path(),'utf8').replace(/^﻿/,'').split(/\r\n/);
ok(csv.length===7&&csv.slice(1).every(l=>!/Lucid|MyFunded|Données de marché/.test(l))&&csv.some(l=>/Abonnement graphiques/.test(l)),'le CSV du journal : les 6 dépenses du swing');
ok(dl.suggestedFilename()==='minotor-depenses-tout-swing.csv'&&await p.evaluate(()=>!Object.prototype.hasOwnProperty.call(document,'createElement')),'son nom dit le mode : '+dl.suggestedFilename()+' (document.createElement rendu tel quel)');

// ═══ 5. La feuille « Modifier » : le mode de la ligne ═══
const feuille='#cpj-ov.on .cpj-f, #cpj-cote .cpj-f:not(.cpj-rien)';
const lireF=()=>p.evaluate(sel=>{const f=document.querySelector(sel);if(!f)return null;
  return {t:(f.querySelector('#cpj-f-t')||{}).textContent,seg:[...f.querySelectorAll('.swa-mseg [role=radio]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join('|'),
    ou:(f.querySelector('.swa-ou')||{}).textContent,ml:(f.querySelector('.swa-ml')||{}).textContent,sous:(f.querySelector('.swa-mli .cpj-li-l small')||{}).textContent,
    ok:!!(f.querySelector('.cpj-ok')&&!f.querySelector('.cpj-ok').disabled),mode:(cpjRow(CPJ.t,CPJ.id)||{}).mode||''}},feuille);
await p.evaluate(()=>{const b=document.querySelector('#cp-j-g .cpj-r[data-id="x9"]');b.scrollIntoView({block:'center'})});
await p.click('#cp-j-g .cpj-r[data-id="x9"]');await pause(500);
let ff=await lireF();
ok(ff&&ff.seg==='Scalping:false|Swing:true|Aucun:false'&&ff.ou==='Elle est dans la comptabilité du swing'&&!ff.ok,'une ligne sans compte : son mode se règle (Swing coché, « '+(ff&&ff.ou)+' »)');
await shot('feuille_swing');
await p.click(feuille.split(',').map(s=>s+' .swa-mseg [data-swal=""]').join(','));await pause(250);
ff=await lireF();
ok(ff.seg==='Scalping:false|Swing:false|Aucun:true'&&ff.ou==='Sans mode, elle n’est que dans « Tout »'&&ff.ok&&ff.mode==='swing','« Aucun » : la copie change, « Enregistrer » s’allume, rien n’est encore écrit');
// au clavier dans la feuille : ← revient à Swing, puis → à Aucun
await p.keyboard.press('ArrowLeft');await pause(150);
const kf=await p.evaluate(()=>({c:(document.querySelector('.swa-mseg [aria-checked=true]')||{}).textContent,f:document.activeElement&&document.activeElement.textContent}));
await p.keyboard.press('ArrowRight');await pause(150);
ff=await lireF();
ok(kf.c==='Swing'&&kf.f==='Swing'&&ff.seg.endsWith('Aucun:true'),'au clavier : ← Swing (le focus suit), → Aucun');
// fermer avec ce changement : la fenêtre d'abandon, « Continuer » garde la feuille
await p.keyboard.press('Escape');await pause(400);
const ab=await p.evaluate(()=>({t:(document.querySelector('.jda-ov .jda-t')||{}).textContent,non:(document.querySelector('.jda-ov .jda-non')||{}).textContent}));
ok(ab.t==='Abandonner les changements ?'&&ab.non==='Continuer','Échap avec un changement : « '+ab.t+' » (fenêtre maison)');
await p.click('.jda-ov .jda-non');await pause(400);
ff=await lireF();
ok(ff&&ff.seg.endsWith('Aucun:true'),'« Continuer » : la feuille reste, « Aucun » toujours choisi');
await p.click(feuille.split(',').map(s=>s+' .cpj-ok').join(','));await pause(700);
const apres=await p.evaluate(()=>({mode:'mode' in getUserData().accounting.expenses.find(r=>r.id==='x9'),som:document.querySelector('#cp-j-g .cpj-som').textContent,
  sans:(document.querySelector('#cp-g .swa-sans span')||{}).textContent,ouverte:!!(CPJ&&CPJ.id==='x9')}));
ok(!apres.mode&&apres.som==='5 dépenses · $808.00 · toutes périodes'&&apres.sans==='2 lignes sans compte ne sont que dans « Tout »','« Enregistrer » : x9 n’a plus de mode, elle quitte le swing ('+apres.som+') ; la note : « '+apres.sans+' »');
ok(apres.ouverte,'la feuille reste sur la ligne enregistrée');
await p.evaluate(()=>{try{cpjFermer(true)}catch(_){}});await pause(300);
// « Les voir » : le journal des lignes sans mode
await p.click('#cp-g .swa-sans .swa-lien');await pause(900);
jj=await lireJ();
ok(jj.seg==='Tout'&&jj.puce&&jj.lignes.sort().join()==='x8,x9'&&/sans mode/.test(jj.som),'« Les voir » : le journal sur les lignes sans mode (x8, x9), Tout coché, la puce « Sans mode » ('+jj.som+')');
const fp=await p.evaluate(()=>document.activeElement&&document.activeElement.matches('#cp-j-g .swa-jp .cp-puce-x'));
ok(fp,'le focus va à la croix de la puce');
await shot('j_sansmode');
await p.click('#cp-j-g .cpj-r[data-id="x8"]');await pause(500);
await p.click(feuille.split(',').map(s=>s+' .swa-mseg [data-swal=swing]').join(','));await pause(200);
await p.click(feuille.split(',').map(s=>s+' .cpj-ok').join(','));await pause(700);
jj=await lireJ();
ok(await p.evaluate(()=>getUserData().accounting.expenses.find(r=>r.id==='x8').mode==='swing')&&jj.lignes.join()==='x9'&&jj.puce,'x8 réglée en Swing : elle quitte les lignes sans mode (reste x9)');
await p.evaluate(()=>{try{cpjFermer(true)}catch(_){}});await pause(200);
await p.click('#cp-j-g .swa-jp .cp-puce-x');await pause(800);
jj=await lireJ();
ok(jj.seg==='Swing'&&!jj.puce&&jj.som==='6 dépenses · $847.00 · toutes périodes','la puce retirée : le filtre retenu revient (Swing : x8 y entre, x9 n’y est plus : '+jj.som+')');
// une ligne qui nomme un compte : son mode se lit sur le compte
await p.click('#cp-j-g .cpj-r[data-id="x5"]');await pause(500);
ff=await lireF();
ok(ff&&!ff.seg&&ff.ml==='Swing'&&ff.sous==='suit le compte Topstep 100K','une ligne qui nomme un compte : « '+ff.ml+' · '+ff.sous+' » (lecture seule)');
const lot=await p.evaluate(()=>{const b=[...document.querySelectorAll('#cp-j-g .cpj-r[data-t=lot]')][0];return b&&b.dataset.id});
await p.evaluate(id=>cpjOuvrir('lot',id),lot);await pause(400);
const fl=await p.evaluate(sel=>{const f=document.querySelector(sel);return f&&{mode:!!f.querySelector('.swa-mgr'),n:f.querySelectorAll('.cpj-li-b').length}},feuille);
ok(fl&&!fl.mode&&fl.n===2,'la feuille d’un lot n’a pas de mode (ses 2 achats en ont un chacun)');
await p.evaluate(()=>{const id=CP_LOTS[CPJ.id][0];cpjOuvrir('exp',id,{retour:{t:'lot',id:CPJ.id}})});await pause(400);
ff=await lireF();
ok(ff&&ff.ml==='Scalping et Swing'&&/suit le compte Apex 50K #/.test(ff.sous),'un achat du lot Apex : « '+(ff&&ff.ml)+' · '+(ff&&ff.sous)+' »');
await p.evaluate(()=>{try{cpjFermer(true)}catch(_){};const d=getUserData();d.accounting.expenses.find(r=>r.id==='x9').mode='swing';delete d.accounting.expenses.find(r=>r.id==='x8').mode;renderGlobal()});await pause(400);

// ═══ 6. Une ligne ajoutée en mode Swing ═══
await p.evaluate(()=>cpaOuvrir('coller','g','dep'));await pause(400);
await p.fill('#cpa-tab','Date;Prop firm;Compte;Prix\n16/10/2026;Topstep;;49\n16/10/2026;Topstep;Topstep 100K;59');
await p.click('#cpa .cpa-coller .cp-btn.cp-or');await pause(400);
const nLot=await p.evaluate(()=>CPA.lot.length);
await p.click('#cpa .cpa-go');await pause(900);
const ajout=await p.evaluate(()=>{const E=getUserData().accounting.expenses.filter(r=>r.date==='2026-10-16');return E.map(r=>(r.account||'—')+':'+(r.mode||'')).sort()});
ok(nLot===2&&ajout.join()==='Topstep 100K:,—:swing','en mode Swing : la ligne sans compte reçoit mode:swing, celle qui nomme un compte suit le sien ('+ajout.join(' ; ')+')');
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});cpaOuvrir('coller','g','pay')});await pause(400);
await p.fill('#cpa-tab','16/10/2026;Apex;;300');
await p.click('#cpa .cpa-coller .cp-btn.cp-or');await pause(300);
await p.click('#cpa .cpa-go');await pause(900);
const aj2=await p.evaluate(()=>{const P=getUserData().accounting.payouts.filter(r=>r.date==='2026-10-16');return P.map(r=>(r.account||'—')+':'+('mode' in r?r.mode:'rien'))});
ok(aj2.join()==='—:rien','en mode Scalping : rien n’est écrit sur la ligne ('+aj2.join()+')');
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});const d=getUserData();d.vault.push({id:'v3',name:'preuve.png',type:'image/png',size:1000,added:'2026-10-16',date:'2026-10-16',propfirm:'Tradeify',account:'',amount:150})});
await p.evaluate(()=>docToPayout('v3'));await pause(1200);
const aj3=await p.evaluate(()=>{const r=getUserData().accounting.payouts.find(x=>/preuve\.png/.test(x.comment||''));return r&&r.mode});
ok(aj3==='swing','« Créer la ligne dans le registre » (coffre) en mode Swing : mode:swing');
// on rend les données du test
await p.evaluate(()=>{const d=getUserData();d.accounting.expenses=d.accounting.expenses.filter(r=>r.date!=='2026-10-16');d.accounting.payouts=d.accounting.payouts.filter(r=>r.date!=='2026-10-16');d.vault=d.vault.filter(v=>v.id!=='v3');CP.g.q='';switchView('compta-global')});await pause(800);

// ═══ 7. Le bilan pour le comptable ═══
await p.evaluate(()=>cpbOuvrir());await pause(900);
const lireB=()=>p.evaluate(()=>{const D=cpbDonnees();return {seg:[...document.querySelectorAll('#cpb .swa-cpb [role=radio]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join('|'),
  lib:(document.querySelector('#cpb-pages .cpb-dt-d b')||{}).textContent,e:D.exp.map(r=>r.id).sort().join(),p:D.pay.map(r=>r.id).sort().join(),net:D.S.net,docs:D.docs.map(v=>v.id).sort().join(),
  dit:(document.querySelector('#cpb .swa-cpb-p')||{}).textContent,per:CPB.per}});
let bb=await lireB();
ok(bb.seg==='Tout:false|Scalping:false|Swing:true'&&bb.lib==='Année 2026 · Swing','le bilan s’ouvre sur le filtre de la comptabilité (Swing) et le dit : « '+bb.lib+' »');
ok(bb.e===EXP.swing.e.join()&&bb.p===EXP.swing.p.join()&&bb.net===EXP.swing.net&&bb.docs==='v1','ses lignes : celles du swing (net '+bb.net+'), ses justificatifs : la preuve du payout TPT seulement');
await shot('bilan_swing');
const [dlb]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>cpbCsv())]);
const csvb=fs.readFileSync(await dlb.path(),'utf8').replace(/^﻿/,'').split(/\r\n/);
ok(dlb.suggestedFilename()==='bilan-minotor-2026-swing.csv'&&csvb.length===1+EXP.swing.e.length+EXP.swing.p.length&&!csvb.some(l=>/Lucid|MyFunded/.test(l)),
  'les lignes du bilan en CSV : '+(csvb.length-1)+' lignes du swing, « '+dlb.suggestedFilename()+' »');
await p.click('#cpb .swa-cpb [data-swab=scalping]');await pause(700);
bb=await lireB();
ok(bb.lib==='Année 2026 · Scalping'&&bb.e===EXP.scalping.e.join()&&bb.p===EXP.scalping.p.join()&&bb.net===EXP.scalping.net&&bb.docs==='v2','Scalping : « '+bb.lib+' », net '+bb.net+', la preuve du payout MFF');
const fb=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-swab'));
await p.keyboard.press('ArrowLeft');await pause(600);
bb=await lireB();
ok(fb==='scalping'&&bb.lib==='Année 2026'&&bb.e===EXP.tout.e.join()&&bb.p===EXP.tout.p.join()&&bb.docs==='v1,v2'&&/Toutes tes lignes/.test(bb.dit),'au clavier (←) : Tout, « '+bb.lib+' », toutes les lignes et les deux justificatifs');
const pg=await p.evaluate(()=>({n:document.querySelectorAll('#cpb-pages .cpb-pg').length,t:document.getElementById('cpb-pgr-t').textContent}));
ok(pg.n>=1&&pg.t==='Page 1 sur '+pg.n,'l’aperçu se recompose : '+pg.t);
await p.keyboard.press('Escape');await pause(400);
ok(await p.evaluate(()=>!CPB.ouvert),'Échap ferme le bilan');

// ═══ 8. Le coffre-fort ═══
await p.evaluate(()=>switchView('payout'));await pause(1700);
const lireV=()=>p.evaluate(()=>{const h=document.getElementById('vt-host'),tx=s=>(h.querySelector(s)||{}).textContent||'';
  const vit=[...h.querySelectorAll('.vt-vit-tabs button')].map(b=>b.textContent);
  const just=[...h.querySelectorAll('.vt-ks .vt-k.preuve dd')].map(x=>x.textContent).join('');
  return {seg:(h.querySelector('.swa-seg [aria-checked=true]')||{}).textContent,dit:tx('.swa-dit'),tot:tx('.vt-cf-c b'),an:tx('.vt-tr-n'),just,vit:vit.join('|'),
    cps:[...h.querySelectorAll('.vt-cl-n b')].map(b=>b.textContent).join('|'),docs:h.querySelectorAll('.vt-doc').length,premier:h.firstElementChild&&h.firstElementChild.className}});
let vv=await lireV();
ok(vv.premier==='swa-vt'&&vv.seg==='Swing'&&vv.dit==='2 payouts sur 3','le coffre en mode Swing : la barre en tête, Swing par défaut (« '+vv.dit+' »)');
ok(vv.tot===await p.evaluate(()=>a2M(1620))&&vv.an===vv.tot&&vv.just==='1 / 2','le trésor du swing : '+vv.tot+' (TPT 900 + Tradeify 720), justifiés '+vv.just);
ok(vv.vit==='Payouts2|Challenges validés1'&&vv.cps==='Take Profit Trader|Tradeify'&&vv.docs===2,'la vitrine ('+vv.vit+'), les compartiments ('+vv.cps+') ; les 2 justificatifs restent');
await shot('coffre_swing');
await p.click('#vt-host .swa-seg [data-swam=scalping]');await pause(1700);
vv=await lireV();
ok(vv.seg==='Scalping'&&vv.tot===await p.evaluate(()=>a2M(500))&&vv.just==='1 / 1'&&vv.vit==='Payouts1|Challenges validés1'&&vv.cps==='My Funded Futures'&&vv.docs===2,   // (le compartiment au nom officiel de la firme, firmes.mjs)

  'Scalping : '+vv.tot+', justifiés '+vv.just+', '+vv.vit+', '+vv.cps+', les justificatifs tous là');
await p.focus('#vt-host .swa-seg [aria-checked=true]');
await p.keyboard.press('ArrowLeft');await pause(1700);
vv=await lireV();
const fv=await p.evaluate(()=>document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#vt-host .swa-seg')?document.activeElement.textContent.trim():'');
ok(vv.seg==='Tout'&&fv==='Tout'&&vv.tot===await p.evaluate(()=>a2M(2120))&&vv.just==='2 / 3'&&vv.vit==='Payouts3|Challenges validés2'&&!vv.dit,'au clavier (←) : Tout, '+vv.tot+', justifiés '+vv.just+', le focus suit');
const choix=await p.evaluate(()=>JSON.stringify(SWA.ch));
ok(/"coffre":\{"swing":"tout"\}/.test(choix)&&/"cpta":\{[^}]*"swing":"swing"/.test(choix),'le coffre retient son propre choix, la comptabilité le sien ('+choix+')');
await p.click('#vt-host .swa-seg [data-swam=swing]');await pause(700);

// ═══ 9. La bascule de mode sur la page (swaPageRendre) : elle se redessine sur place, le journal reste le journal ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});SWA.ch.cpta.scalping='tout';switchView('compta-global');cpVue('j')});await pause(900);
const bs=await p.evaluate(()=>{
  const lire=()=>({vue:CP.vue,seg:(document.querySelector('#cp-g .swa-seg [aria-checked=true]')||{}).textContent,som:(document.querySelector('#cp-j-g .cpj-som')||{}).textContent});
  const a=lire();jdModeChoisir('scalping',{sans:1});const sur=swaPageSur('compta-global')&&swaPageRendre('compta-global');
  const b=lire();jdModeChoisir('swing',{sans:1});swaPageRendre('compta-global');const c=lire();
  return {a,b,c,sur}});
ok(bs.sur&&bs.a.seg==='Swing'&&bs.b.vue==='j'&&bs.b.seg==='Tout'&&/^9 dépenses/.test(bs.b.som)&&bs.c.vue==='j'&&bs.c.seg==='Swing'&&/^6 dépenses/.test(bs.c.som),
  'la bascule redessine la page sur place : le journal reste, Swing → Tout ('+bs.b.som+') → Swing');
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('payout')});await pause(900);
const bv=await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});swaPageRendre('payout');const a=(document.querySelector('#vt-host .swa-seg [aria-checked=true]')||{}).textContent;
  jdModeChoisir('swing',{sans:1});swaPageRendre('payout');return {a,b:(document.querySelector('#vt-host .swa-seg [aria-checked=true]')||{}).textContent}});
ok(bv.a==='Tout'&&bv.b==='Swing','le coffre aussi : Tout en mode Scalping, Swing en mode Swing');

// ═══ 10. Le mode Scalping d'un membre qui a le swing : la page d'avant, avec le sélecteur ═══
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});SWA.ch.cpta.scalping='tout';switchView('compta-global')});await pause(900);
// (les deux rendus dans le même instant : le filet des coins, v12.js, repasse ensuite sur la page)
const sc=await p.evaluate(()=>{
  const h=document.getElementById('cp-g');cptaVue('g');
  const c=h.cloneNode(true), seg=!!c.querySelector('.swa-seg');c.querySelectorAll('.swa-seg,.swa-sans').forEach(e=>e.remove());const a=c.innerHTML;
  SWA_O.cptaVue('g');const b=h.innerHTML;cptaVue('g');
  return {pareil:a===b,seg}});
ok(sc.seg&&sc.pareil,'en mode Scalping (filtre Tout) : la vue d’ensemble est exactement l’ancienne, plus le sélecteur');
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1})});

// ═══ 11. Au téléphone, et rien qui déborde ═══
const deb=async nom=>{const r=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,w:innerWidth}));ok(r.sw<=r.w+1,nom+' : rien ne déborde ('+r.sw+' ≤ '+r.w+')')};
await p.evaluate(()=>switchView('compta-global'));await pause(900);await deb('la vue d’ensemble');
if(tel){
  const t=await p.evaluate(()=>{const s=document.querySelector('#cp-g .swa-seg'),v=document.querySelector('#cp-g .cp-vue'),r=s.getBoundingClientRect(),rv=v.getBoundingClientRect();
    return {w:Math.round(r.width),bw:Math.round(document.querySelector('#cp-g .cp-barre').getBoundingClientRect().width),h:Math.min(...[...s.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)),
      dessous:r.top>=rv.bottom-1,lien:Math.round((document.querySelector('#cp-g .swa-lien')||{getBoundingClientRect:()=>({height:40})}).getBoundingClientRect().height)}});
  ok(t.dessous&&Math.abs(t.w-t.bw)<=2,'au téléphone : le sélecteur sur sa ligne, toute la largeur ('+t.w+' px)');
  ok(t.h>=40&&t.lien>=40,'des cibles de 40 px au doigt (choix '+t.h+' px, « La voir » '+t.lien+' px)');
  await shot('g_tel',true);
}
await p.evaluate(()=>cpVue('j'));await pause(900);await deb('le journal');
await p.click('#cp-j-g .cpj-r[data-id="x9"]');await pause(600);await deb('la feuille');
if(tel){const ov=await p.evaluate(()=>!!document.querySelector('#cpj-ov.on .swa-mseg'));ok(ov,'au téléphone, la feuille passe par-dessus la page, son mode avec');await shot('feuille_tel')}
await p.evaluate(()=>{try{cpjFermer(true)}catch(_){}});await pause(300);
await p.evaluate(()=>cpVue('m'));await pause(900);await deb('Mois par mois');
await p.evaluate(()=>switchView('payout'));await pause(1200);await deb('le coffre');
if(tel)await shot('coffre_tel');
await p.evaluate(()=>{switchView('compta-global');cpbOuvrir()});await pause(900);await deb('le bilan');
if(tel)await shot('bilan_tel');
await p.evaluate(()=>cpbFermer());await pause(300);

// ═══ 12. Aucun title, rien de natif, dans tout ce qui a été posé ═══
const ti=await p.evaluate(()=>document.querySelectorAll('.swa-seg [title],.swa-sans [title],.swa-mseg [title],.swa-vt [title],.swa-cpb [title],.swa-jp [title],#cp-g [title],#cp-m [title]').length);
ok(ti===0,'aucun attribut title');
ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));

// ═══ 13. Un membre sans swing : exactement l'ancienne page, rien de posé ═══
await p.evaluate(()=>{
  const c=JSON.parse(JSON.stringify(getUserData()));
  delete c.mode;delete c.modes;Object.values(c.accounts).forEach(a=>{delete a.mode});c.swing={v:1,positions:[],plans:{},pref:{},overnight:{}};
  c.accounting.expenses.forEach(r=>{delete r.mode});c.accounting.payouts.forEach(r=>{delete r.mode});
  Object.values(c.accounts).forEach(a=>['challenge','funded'].forEach(ph=>{if(a[ph]&&Array.isArray(a[ph].days))a[ph].days=a[ph].days.filter(x=>!x.sw)}));
  userDataCache=c;switchView('compta-global');
});await pause(900);
const ns=await p.evaluate(()=>{
  const out={a:jdASwing(),actif:swaActif()};
  const h=document.getElementById('cp-g');
  cptaVue('g');out.seg=!!h.querySelector('.swa-seg,.swa-sans');
  const a=h.innerHTML;SWA_O.cptaVue('g');out.g=a===h.innerHTML;
  cpVue('j');const j1=h.innerHTML;SWA_O.cptaVue('g');out.j=j1===h.innerHTML;
  const r=document.querySelector('#cp-j-g .cpj-r[data-t=exp]');cpjOuvrir('exp',r.dataset.id);
  out.f=cpjFeuilleHTML(!!document.querySelector('#cpj-ov.on'))===SWA_O.cpjFeuilleHTML(!!document.querySelector('#cpj-ov.on'));
  out.mf=!!document.querySelector('.swa-mgr');cpjFermer(true);
  // (sans l'arrivée : ses chiffres partent de $0 et comptent)
  cpVue('m');cptaVue('m');const m1=document.getElementById('cp-m').innerHTML;SWA_O.cptaVue('m');const m2=document.getElementById('cp-m').innerHTML;out.m=m1===m2;
  if(!out.m){let i=0;while(i<m1.length&&m1[i]===m2[i])i++;out.dm=[m1.slice(Math.max(0,i-160),i+80),m2.slice(Math.max(0,i-160),i+80)]}
  switchView('payout');const vh=document.getElementById('vt-host'),norm=s=>s.replace(/vtc\d+/g,'vtc');const v1=norm(vh.innerHTML);SWA_O.vtRendre(getUserData(),[...getUserData().vault].sort((a,b)=>(b.date||'').localeCompare(a.date||'')));out.v=v1===norm(vh.innerHTML);
  out.vb=!!vh.querySelector('.swa-vt');
  switchView('compta-global');cpbOuvrir();out.b=!document.querySelector('#cpb .swa-cpb')&&!/·\s*(Swing|Scalping)/.test(cpbBornes().lib);cpbFermer();
  return out;
});await pause(400);
ok(!ns.a&&!ns.actif&&!ns.seg&&!ns.vb,'un membre sans swing : ni sélecteur, ni note, ni barre au coffre '+JSON.stringify({a:ns.a,actif:ns.actif,seg:ns.seg,vb:ns.vb}));
ok(ns.g&&ns.j&&ns.m,'la vue d’ensemble, le journal et Mois par mois sont exactement ceux d’avant (le même HTML) '+JSON.stringify({g:ns.g,j:ns.j,m:ns.m}));
if(ns.dm)console.log(ns.dm.join('\n-----\n'));
ok(ns.f&&!ns.mf,'la feuille « Modifier » est exactement celle d’avant, sans mode');
ok(ns.v,'le coffre est exactement celui d’avant');
ok(ns.b,'le bilan n’a pas de choix de mode et ne dit aucun mode');

ok(!errs.length,'aucune erreur de page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
console.log('\n'+nOk+' OK, '+nKo+' ÉCHEC');
await fin();
