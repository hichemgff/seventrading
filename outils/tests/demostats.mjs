// Les comptes démo dans les Statistiques (18 octobre 2026) : le sélecteur « Réel · Démo » de la page, en mode Scalping
// (#st2) et en mode Swing (#sws). Le réel intact : la page « Réel » d'un membre qui a des comptes démo est, rubrique par
// rubrique et au caractère près, celle du même membre dont on a retiré ses comptes démo (et le sélecteur n'existe pas sans
// compte démo) ; les fonctions d'index.html (statsMoisDispos, coachTrades, rapCalc) et st2Trades lisent le réel par
// défaut. La démo juste : le net, les journées, les séances, les comptes et les trades recalculés à part sur les données de
// DM_PLUS ; les issues des comptes démo, leurs prop firms sans argent réel, ni « Partager », ni « Comptabilité » ; en
// Swing, les positions démo (d1, la part démo de d3) et le filtre des seuls comptes démo. Le sélecteur à la souris et au
// clavier (← →), le focus qui suit, le choix gardé par page (et après un rechargement), DM_SEUL (Démo d'office, le réel
// vierge) ; rien de natif, aucun title, rien qui déborde, aucune erreur.
//   node demostats.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {DM_PLUS,DM_SEUL} from './demodemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8861+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// (un rendu de page qui échoue dans jdMondeChoisir n'est qu'un console.warn « monde … » : il compte comme une erreur)
p.on('console',m=>{if(m.type()==='warning'&&/^monde/.test(m.text()))errs.push('MONDE '+m.text())});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=n=>p.screenshot({path:S+'shots/demostats_'+n+'_'+W+'.png'});
const pause=ms=>p.waitForTimeout(ms);
await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
const charger=async()=>{
  await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(DM_PLUS);
  await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});window._st2T=null});
};
await charger();
await p.evaluate(()=>{try{localStorage.removeItem('jd-demo')}catch(_){}DMO.ch=null});
const debord=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
const sansTitle=()=>p.evaluate(()=>[...document.querySelectorAll('[title]')].filter(e=>e.offsetParent&&!e.closest('svg')).map(e=>e.tagName+'.'+e.className).slice(0,4));
// (refonte des statistiques, étape 2 : « Résultat » se fond dans le pupitre et la carte des séances ; Tes comptes remontent)
const RUB=['carte','comptes','edge','quand','erreurs'], RUBW=['gain','edge','tenue','exec','comptes'];
// Ce que montre une page (sans le sélecteur ni l'enveloppe qui le porte) : son texte, ses valeurs chiffrées, ses libellés
// accessibles, son nombre d'éléments.
const lire=host=>p.evaluate(host=>{
  const h=document.getElementById(host);if(!h)return null;
  const c=h.cloneNode(true);
  // (au téléphone, la rangée collée dit la partie lue, qui suit la lecture : refonte des statistiques, étape 7 ;
  //  celle du Swing nomme aussi la partie qu'on lit : c'est la lecture, pas le contenu — étape 9)
  c.querySelectorAll('.jd-monde,.st2-dk-somm,.sws-dk-somm').forEach(e=>e.remove());
  c.querySelectorAll('.st2-b2').forEach(w=>w.replaceWith(...w.childNodes));
  c.querySelectorAll('.st2-tete-m').forEach(e=>e.classList.remove('st2-tete-m'));
  return {txt:c.textContent.replace(/\s+/g,' ').trim(),v:[...c.querySelectorAll('[data-v]')].map(e=>e.dataset.v).join(','),
    al:[...c.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).join('|'),n:c.querySelectorAll('*').length};
},host);
const tour=async(host,rubs,fn)=>{const o={};for(const r of rubs){await p.evaluate(([f,r])=>window[f](r),[fn,r]);await pause(250);o[r]=await lire(host)}return o};
const ouvrirStats=async()=>{await p.evaluate(()=>{window.scrollTo(0,0);switchView('stats')});await pause(700)};
const pareil=(a,b)=>a&&b&&a.txt===b.txt&&a.v===b.v&&a.al===b.al&&a.n===b.n;
const ecart=(a,b)=>{if(!a||!b)return 'absent';if(a.txt!==b.txt){let i=0;while(i<a.txt.length&&a.txt[i]===b.txt[i])i++;return 'texte : « '+a.txt.slice(Math.max(0,i-40),i+60)+' » / « '+b.txt.slice(Math.max(0,i-40),i+60)+' »'}
  return a.v!==b.v?'valeurs':a.al!==b.al?'libellés':'éléments '+a.n+' / '+b.n};
const SNAP=await p.evaluate(()=>JSON.stringify(getUserData()));

/* ══════════ 0. Les données : la démo comptée à part, sur DM_PLUS ══════════ */
const ATT=await p.evaluate(()=>{
  const d=getUserData(), A=d.accounts, de='2026-09-17', a='2026-10-16', par={}, cpt={}, ids=new Set();let seances=0;
  for(const k in A){const x=A[k];if(!x||!x.demo)continue;let n=0;
    for(const ph of ['challenge','funded'])for(const j of ((x[ph]||{}).days||[])){
      if(j.sw)continue;const iso=String(j.date||'').slice(0,10);if(iso<de||iso>a)continue;
      par[iso]=(par[iso]||0)+(+j.pl||0);seances++;n++}
    if(n)cpt[k]=1;
    for(const t of (((x.challenge||{}).tv||{}).trades||[]))ids.add(t.id)}
  const reels=Object.keys(A).filter(k=>A[k]&&!A[k].demo).map(k=>nomCompte(A[k])), demos=Object.keys(A).filter(k=>A[k]&&A[k].demo).map(k=>nomCompte(A[k]));
  return {net:Object.values(par).reduce((s,v)=>s+v,0),jours:Object.keys(par).length,verts:Object.values(par).filter(v=>v>0).length,
    seances,comptes:Object.keys(cpt).length,trades:ids.size,demos,reels:reels.filter(n=>n&&!demos.some(x=>x.includes(n)))};
});
ok(ATT.net===4610&&ATT.jours===12&&ATT.verts===8&&ATT.seances===20&&ATT.comptes===5&&ATT.trades===15,
  'la démo comptée à part (30 jours) : $'+ATT.net+', '+ATT.jours+' journées dont '+ATT.verts+' vertes, '+ATT.seances+' séances, '+ATT.comptes+' comptes, '+ATT.trades+' trades');

/* ══════════ 1. La référence : le même membre sans ses comptes démo ══════════ */
await p.evaluate(()=>{
  const d=getUserData();Object.keys(d.accounts).forEach(k=>{if(estDemo(d.accounts[k]))delete d.accounts[k]});
  d.liens=(d.liens||[]).filter(l=>l.id!=='gd');
  d.swing.positions=d.swing.positions.filter(x=>x.id!=='d1'&&x.id!=='d2');
  const d3=d.swing.positions.find(x=>x.id==='d3');if(d3)d3.comptes=['APX-1-C'];
  if(typeof swcSync==='function')swcSync(d);window._st2T=null;
});
await ouvrirStats();
const REF={sel:await p.evaluate(()=>document.querySelectorAll('.jd-monde').length)};
REF.st2=await tour('st2',RUB,'st2Onglet');
REF.fn=await p.evaluate(()=>{const d=getUserData(),t=st2Trades(d);
  return {mois:JSON.stringify(statsMoisDispos()),rap:JSON.stringify([rapCalc(d,0),rapCalc(d,-1),rapCalc(d,-2)]),coach:coachTrades(d).length,t2:t.T.length+'/'+t.Tc.length}});
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await ouvrirStats();
REF.selW=await p.evaluate(()=>document.querySelectorAll('.jd-monde').length);
REF.sws=await tour('sws',RUBW,'swsOnglet');
ok(REF.sel===0&&REF.selW===0,'sans compte démo : aucun sélecteur (Scalping et Swing), la page d’avant');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));

/* ══════════ 2. Le réel intact : les comptes démo revenus, la vue « Réel » ══════════ */
await p.evaluate(s=>{userDataCache=JSON.parse(s);window._st2T=null},SNAP);
await ouvrirStats();
ok(await p.evaluate(()=>jdMondeVue('stats')==='reel'),'un membre qui a des comptes réels : « Réel » par défaut');
const R1=await tour('st2',RUB,'st2Onglet');
RUB.forEach(r=>ok(pareil(R1[r],REF.st2[r]),'Réel = la page sans les comptes démo, rubrique « '+r+' »'+(pareil(R1[r],REF.st2[r])?'':' — '+ecart(R1[r],REF.st2[r]))));
const txtReel=RUB.map(r=>R1[r].txt).join(' ');
ok(!/démo/i.test(txtReel),'Réel : le mot « démo » n’apparaît nulle part (hors du sélecteur)');
ok(!ATT.demos.some(n=>txtReel.includes(n)),'Réel : aucun compte démo nommé');
const FN=await p.evaluate(()=>{const d=getUserData(),t=st2Trades(d);
  const td=st2Trades(d,'demo'), t2=st2Trades(d), cd=coachTrades(d,'demo');
  return {mois:JSON.stringify(statsMoisDispos()),moisD:statsMoisDispos('demo'),rap:JSON.stringify([rapCalc(d,0),rapCalc(d,-1),rapCalc(d,-2)]),coach:coachTrades(d).length,
    coachDm:coachTrades(d).filter(x=>/^dm/.test(x.id)).length,coachD:cd.length,coachDok:cd.every(x=>/^dm/.test(x.id)),
    t2:t.T.length+'/'+t.Tc.length,t2dm:t.Tc.filter(x=>/^dm/.test(x.id)).length,tD:td.T.length+'/'+td.Tc.length,tDok:td.Tc.every(x=>/^dm/.test(x.id)),
    memo:t2===t&&!!(window._st2T&&window._st2T.reel&&window._st2T.demo),rapD:rapCalc(d,-1,'demo'),
    // la semaine d'avant des comptes démo, comptée à part (les séances de leurs jours, comme rapCalc)
    rapA:(()=>{const R=rapCalc(d,-1,'demo');let s=0,n=0;for(const k in d.accounts){const a=d.accounts[k];if(!a||!a.demo)continue;
      for(const ph of ['challenge','funded'])for(const j of ((a[ph]||{}).days||[])){if(j.date>=R.de&&j.date<=R.a&&(+j.pl||0)){s+=+j.pl;n++}}}return s})()}});
ok(FN.mois===REF.fn.mois&&FN.rap===REF.fn.rap&&FN.coach===REF.fn.coach,'statsMoisDispos, rapCalc et coachTrades : le réel par défaut, comme sans les comptes démo');
ok(JSON.stringify(FN.moisD)==='["2026-10","2026-09"]','statsMoisDispos(\'demo\') : les mois des comptes démo ('+FN.moisD.join(', ')+')');
ok(FN.coachDm===0&&FN.coachD===30&&FN.coachDok,'coachTrades(d, \'demo\') : les 30 trades des carnets démo, aucun dans le réel');
ok(FN.t2===REF.fn.t2&&FN.t2dm===0,'st2Trades : le réel par défaut ('+FN.t2+', l’équation du risque le lit), aucun trade démo');
ok(FN.tD==='15/30'&&FN.tDok,'st2Trades(d, \'demo\') : 15 décisions, 30 copies (le groupe linké « Copy démo »)');
ok(FN.memo,'la mémoire de st2Trades : une par monde, le réel rendu tel quel après la démo');
ok(Math.abs(FN.rapD.pnl-FN.rapA)<0.01&&FN.rapD.trades===12,'rapCalc(d, −1, \'demo\') : la semaine d’avant des comptes démo ($'+FN.rapD.pnl.toFixed(2)+', '+FN.rapD.trades+' trades)');
// « Ta signature » (le détail d'une séance) : la séance d'un compte démo se compare à tes trades démo, celle d'un compte
// réel à tes trades réels (ici : aucun carnet réel, donc pas de signature) ; coachTrades revient au réel après.
const SIG=await p.evaluate(()=>{const d=getUserData(), l=d.accounts['APX-9-C'].challenge.tv.trades.filter(t=>t.date==='2026-10-05'), ca=currentAccount;
  currentAccount='APX-9-C';const dm=sigChecklist(l);currentAccount='APX-1-C';const re=sigChecklist(l);currentAccount=ca;
  return {dm:/Ta signature/.test(dm),re,apres:coachTrades(d).filter(x=>/^dm/.test(x.id)).length}});
ok(SIG.dm&&SIG.re===''&&SIG.apres===0,'« Ta signature » : sur les trades démo pour une séance démo, jamais mêlée au réel');
// Le sélecteur : sa place, ses choix.
const SEL=await p.evaluate(mob=>{
  const g=document.querySelector('#st2 .jd-monde[data-page="stats"]');if(!g)return null;
  const B=[...g.querySelectorAll('button')], r=g.getBoundingClientRect();
  // (refonte, étape 2 : à l'ordinateur aussi, le sélecteur est dans l'en-tête, qui ne colle pas)
  const dans=!!g.closest('header.st2-tete')&&!g.closest('.st2-dock');
  const tete=document.querySelector('#st2 header.st2-tete'), b1=tete;
  return {dans,role:g.getAttribute('role'),txt:B.map(b=>b.textContent.trim()),coche:B.map(b=>b.getAttribute('aria-checked')),
    tailles:B.map(b=>Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)),
    large:Math.round(r.width),teteL:tete?Math.round(tete.clientWidth-parseFloat(getComputedStyle(tete).paddingLeft)-parseFloat(getComputedStyle(tete).paddingRight)):0,
    b1:b1?b1.scrollWidth<=b1.clientWidth+1:true,tip:B.every(b=>!!b.dataset.tip)};
},mobile);
ok(SEL&&SEL.dans,'le sélecteur : dans l’en-tête'+(mobile?', sous le titre':', à côté de « Mes trades · Le marché »'));
ok(SEL&&SEL.role==='radiogroup'&&SEL.txt.join('·')==='Réel·Démo'&&SEL.coche.join('·')==='true·false'&&SEL.tip,'le sélecteur : « Réel · Démo », Réel choisi, chaque choix a sa bulle');
if(mobile){
  ok(SEL&&SEL.tailles.every(t=>{const[w,h]=t.split('×').map(Number);return w>=40&&h>=40})&&Math.abs(SEL.large-SEL.teteL)<=2,'au téléphone : sur toute la largeur, cibles de 40 px ('+(SEL&&SEL.tailles.join(', ')+' ; '+SEL.large+' / '+SEL.teteL)+')');
}else ok(SEL&&SEL.b1,'l’en-tête tient sur sa ligne avec le sélecteur');
await shot('reel');

/* ══════════ 3. La démo, à la souris ══════════ */
await p.locator('#st2 .jd-monde[data-page="stats"] button',{hasText:'Démo'}).click();await pause(700);
const D1=await p.evaluate(()=>{
  const a=document.activeElement, g=document.querySelector('#st2 .jd-monde[data-page="stats"]');
  let ls=null;try{ls=JSON.parse(localStorage.getItem('jd-demo')||'null')}catch(_){}
  const cov=(document.querySelector('#st2-verdict .st2-cov')||{}).textContent||'';
  return {vue:jdMondeVue('stats'),ls,focus:!!(a&&a.closest&&a.closest('#st2 .jd-monde[data-page="stats"]'))&&a.textContent.trim()==='Démo'&&a.getAttribute('aria-checked')==='true',
    coche:g?[...g.querySelectorAll('button')].map(b=>b.getAttribute('aria-checked')).join('·'):'',
    pil:(document.querySelector('#st2-verdict .st2-s-lab .dmo-pil')||{}).textContent||'',pilTip:!!(document.querySelector('#st2-verdict .dmo-pil[data-st]')),
    net:+((document.querySelector('#st2-verdict .st2-net')||{}).dataset||{}).v,cov:cov.replace(/\s+/g,' ')};
});
ok(D1.vue==='demo'&&D1.ls&&D1.ls.stats==='demo','un clic sur « Démo » : la page passe en démo, le choix gardé (localStorage jd-demo)');
ok(D1.focus&&D1.coche==='false·true','le focus reste sur le choix fait');
ok(D1.pil==='Démo'&&D1.pilTip,'le pupitre le dit : la pastille « Démo » (sa bulle)');
ok(D1.net===ATT.net,'le net des comptes démo : $'+D1.net+' (attendu $'+ATT.net+')');
ok(/12 jours tradés/.test(D1.cov)&&/20 séances sur 5 comptes/.test(D1.cov)&&/15 trades relevés/.test(D1.cov)&&/comptes linkés/.test(D1.cov),'la couverture : 12 jours tradés, 20 séances sur 5 comptes, 15 trades relevés, des comptes linkés ('+D1.cov+')');
await shot('demo');
const RD=await tour('st2',RUB,'st2Onglet');
const txtD=RUB.map(r=>RD[r].txt).join(' ');
ok(!ATT.reels.some(n=>txtD.includes(n)),'Démo : aucun compte réel nommé ('+ATT.reels.filter(n=>txtD.includes(n)).join(', ')+')');
ok(!/Comptabilité|dépensé|reçus/.test(txtD),'Démo : ni comptabilité, ni dépenses, ni payouts reçus');
// La carte des séances : pas de partage dans la Communauté, des jalons sans payout ; le pupitre sans « Dans ta poche ».
await p.evaluate(()=>st2Onglet('carte'));await pause(300);
const G1=await p.evaluate(()=>({part:!!document.querySelector('#st2-carte .st2-part'),sem:!!document.getElementById('st2-semaine'),leg:(document.querySelector('#st2-carte .st2-hleg')||{}).textContent||'',
  jal:!!document.querySelector('#st2-carte .st2-hc.jal'),poche:!!document.querySelector('#st2-verdict .st2-poche')}));
ok(G1.sem&&!G1.part&&!G1.poche,'Démo : Ta semaine sans « Partager », le pupitre sans « Dans ta poche » (aucun argent)');
ok(!G1.jal||(/un compte validé ou cramé ce jour-là/.test(G1.leg)&&!/payout/.test(G1.leg)),'Démo, la carte des séances : les jalons sans payout (« un compte validé ou cramé ce jour-là »)');
// Comptes : les issues des comptes démo, leurs prop firms, sans argent réel.
await p.evaluate(()=>st2Onglet('comptes'));await pause(300);
const C1=await p.evaluate(()=>{const r=document.getElementById('st2-comptes');
  const iss=(document.getElementById('st2-b-issues')||{}).textContent||'';
  const pf=[...document.querySelectorAll('#st2-comptes .st2-pf-dm .st2-pf-r .st2-pf-n b')].map(b=>b.textContent.trim());
  return {iss:iss.replace(/\s+/g,' '),rings:document.querySelectorAll('#st2-b-issues .st2-ring, #st2-b-issues [class*="st2-an"]').length,
    pf,compta:[...r.querySelectorAll('button')].some(b=>/Comptabilité/.test(b.textContent)),fi:/Financés payés/.test(r.textContent),
    leg:(document.querySelector('#st2-comptes .st2-pf-leg')||{}).textContent||''}});
ok(/Validés en démo/.test(C1.iss)&&/1 validé · 1 cramé · 3 en cours/.test(C1.iss)&&/50\s?%/.test(C1.iss)&&!C1.fi,'Démo, ce que deviennent tes comptes démo : 1 validé, 1 cramé, 3 en cours, 50 % (ni financés ni payouts)');
// (chaque firme sous son nom officiel au comparateur : « Apex » se lit « Apex Trader Funding », firmes.mjs)
ok(C1.pf.includes('Apex Trader Funding')&&C1.pf.includes('Topstep')&&C1.pf.includes('Sans prop firm')&&C1.pf.length===3,'Démo, par prop firm : Apex Trader Funding, Topstep, Sans prop firm ('+C1.pf.join(', ')+')');
ok(!C1.compta&&/validés/.test(C1.leg)&&/cramés/.test(C1.leg),'Démo, les comptes : pas de bouton « Comptabilité », la légende validés · cramés · en cours');
await p.evaluate(()=>{const r=document.getElementById('st2-comptes');if(r)window.scrollTo(0,r.getBoundingClientRect().top+scrollY-150)});await pause(300);
await shot('demo_comptes');
// Le mois : seulement les mois démo.
// (au téléphone, « Un mois… » est dans la feuille des périodes de la rangée collée : refonte, étape 7)
await p.evaluate(()=>{const b=document.querySelector('#st2 .st2-un');if(b){b.click();return}const d=document.querySelector('#st2 .st2-dk-per');if(d){d.click();const m=document.querySelector('#st2-fe [data-mois]');if(m)m.click()}});await pause(300);
const MO=await p.evaluate(()=>[...document.querySelectorAll('.st2-pop .st2-mo:not([disabled])')].map(b=>b.dataset.k).sort());
ok(JSON.stringify(MO)==='["2026-09","2026-10"]','Démo, « Un mois » : seulement septembre et octobre 2026 ('+MO.join(', ')+')');
await p.keyboard.press('Escape');await pause(200);

/* ══════════ 4. Au clavier : ← → ══════════ */
await p.evaluate(()=>{st2Onglet('carte');window.scrollTo(0,0)});await pause(200);
await p.focus('#st2 .jd-monde[data-page="stats"] [aria-checked="true"]');
await p.keyboard.press('ArrowLeft');await pause(700);
const K1=await p.evaluate(()=>{const a=document.activeElement;return {vue:jdMondeVue('stats'),focus:!!(a&&a.closest&&a.closest('#st2 .jd-monde'))&&a.textContent.trim()==='Réel',
  pil:!!document.querySelector('#st2 .dmo-pil')}});
const RK=await lire('st2');
ok(K1.vue==='reel'&&K1.focus&&!K1.pil,'← : retour au réel, le focus sur « Réel »');
ok(pareil(RK,REF.st2.carte),'← : la page réelle revient, au caractère près'+(pareil(RK,REF.st2.carte)?'':' — '+ecart(RK,REF.st2.carte)));
await p.keyboard.press('ArrowLeft');await pause(300);
ok(await p.evaluate(()=>jdMondeVue('stats')==='reel'),'← au bout : rien ne bouge');
await p.keyboard.press('ArrowRight');await pause(700);
const K2=await p.evaluate(()=>{const a=document.activeElement;return {vue:jdMondeVue('stats'),focus:!!(a&&a.closest&&a.closest('#st2 .jd-monde'))&&a.textContent.trim()==='Démo',
  net:+((document.querySelector('#st2-verdict .st2-net')||{}).dataset||{}).v}});
ok(K2.vue==='demo'&&K2.focus&&K2.net===ATT.net,'→ : la démo, le focus sur « Démo »');

/* ══════════ 5. Le choix gardé par page ══════════ */
await p.evaluate(()=>switchView('calendar'));await pause(500);
const P1=await p.evaluate(()=>({kal:jdMondeVue('kal'),coche:(document.querySelector('#kal .jd-monde[data-page="kal"] [aria-checked="true"]')||{}).textContent}));
ok(P1.kal==='reel'&&P1.coche==='Réel','le Calendrier garde son propre choix (Réel)');
await ouvrirStats();
ok(await p.evaluate(()=>jdMondeVue('stats')==='demo'&&!!document.querySelector('#st2 .dmo-pil')),'retour aux Statistiques : toujours en démo');
// Après un rechargement : le choix revient de localStorage.
await p.reload();await pause(900);
await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
await charger();await ouvrirStats();
const RL=await p.evaluate(()=>({vue:jdMondeVue('stats'),kal:jdMondeVue('kal'),net:+((document.querySelector('#st2-verdict .st2-net')||{}).dataset||{}).v}));
ok(RL.vue==='demo'&&RL.kal==='reel'&&RL.net===ATT.net,'après un rechargement : les Statistiques en démo, le Calendrier en réel');

/* ══════════ 6. Le mode Swing (#sws) ══════════ */
await p.evaluate(()=>jdMondeChoisir('stats','reel',{sansFocus:true}));
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await ouvrirStats();
const RW=await tour('sws',RUBW,'swsOnglet');
RUBW.forEach(r=>ok(pareil(RW[r],REF.sws[r]),'Swing, Réel = la page sans les comptes démo, rubrique « '+r+' »'+(pareil(RW[r],REF.sws[r])?'':' — '+ecart(RW[r],REF.sws[r]))));
const SW0=await p.evaluate(mob=>{const g=document.querySelector('#sws .jd-monde[data-page="stats"]');
  return {ici:!!g,place:g?(mob?!!g.closest('header.sws-tete'):!!g.closest('.sws-b2')):false,st2:!document.getElementById('st2')||document.getElementById('st2').hidden||!document.getElementById('st2').offsetParent,
    tailles:g?[...g.querySelectorAll('button')].map(b=>Math.round(b.getBoundingClientRect().height)):[]}},mobile);
ok(SW0.ici&&SW0.place&&SW0.st2,'Swing : le sélecteur '+(mobile?'dans l’en-tête':'devant la période')+', #st2 caché');
if(mobile)ok(SW0.tailles.every(h=>h>=40),'Swing au téléphone : cibles de 40 px');
// Les options du filtre des comptes, en réel : aucun compte démo.
const opts=async()=>{await p.evaluate(()=>{const b=document.getElementById('sws-cf');if(b)b.click()});await pause(300);
  const o=await p.evaluate(()=>[...document.querySelectorAll('#sws-pop [role=option]')].map(b=>({k:b.dataset.k,t:b.textContent.replace(/\s+/g,' ').trim()})));
  await p.evaluate(()=>{if(typeof swsPopFermer==='function')swsPopFermer(true)});await pause(150);return o};
const OR=await opts();
const demoK=['APX-9-C','APX-7-C','TOP-9-C','APX-8-C','SIM-1-C'];
ok(OR.length>1&&!OR.some(o=>demoK.includes(o.k)),'Swing, Réel : le filtre des comptes sans compte démo ('+OR.length+' choix)');
await p.locator('#sws .jd-monde[data-page="stats"] button',{hasText:'Démo'}).click();await pause(700);
const ATTW=await p.evaluate(()=>{
  const d=getUserData(), L=swgFermees(d,{monde:'demo'}).filter(x=>x.iso>='2026-09-17'&&x.iso<='2026-10-16');
  // le brut, à part : (sortie − entrée) × valeur du point × contrats, sur les comptes démo seulement
  let brut=0;for(const x of d.swing.positions){if(!x.ferme)continue;const ks=(x.comptes||[]).filter(k=>d.accounts[k]&&d.accounts[k].demo);
    const dir=x.sens==='short'?-1:1;brut+=ks.length*(x.ferme.prix-x.entree)*dir*2*(+x.qty||1)}
  return {ids:L.map(x=>x.id).sort().join(','),net:Math.round(L.reduce((s,x)=>s+x.net,0)*100)/100,brut,frais:Math.round(L.reduce((s,x)=>s+(x.brut-x.net),0)*100)/100}});
const DW=await p.evaluate(()=>{const a=document.activeElement;
  return {vue:jdMondeVue('stats'),focus:!!(a&&a.closest&&a.closest('#sws .jd-monde'))&&a.textContent.trim()==='Démo',
    pil:(document.querySelector('#sws-verdict .dmo-pil')||{}).textContent||'',net:+((document.querySelector('#sws-verdict .st2-net')||{}).dataset||{}).v,
    cov:((document.querySelector('#sws-verdict .st2-cov')||{}).textContent||'').replace(/\s+/g,' ')}});
ok(ATTW.ids==='d1,d3'&&ATTW.brut===1300&&ATTW.frais>0&&ATTW.frais<20,'Swing, la démo comptée à part : d1 et la part démo de d3, brut $'+ATTW.brut+', frais $'+ATTW.frais);
ok(DW.vue==='demo'&&DW.focus&&DW.pil==='Démo','Swing : « Démo » à la souris, le focus suit, la pastille');
ok(Math.abs(DW.net-ATTW.net)<0.01,'Swing, Démo : le net des positions démo, $'+DW.net+' (attendu $'+ATTW.net+')');
ok(/2 positions clôturées/.test(DW.cov)&&/1 compte/.test(DW.cov),'Swing, Démo : 2 positions clôturées sur 1 compte ('+DW.cov+')');
const OD=await opts();
ok(OD[0]&&OD[0].k==='tous'&&/comptes démo/.test(OD[0].t)&&OD.slice(1).every(o=>demoK.includes(o.k))&&OD.some(o=>o.k==='APX-9-C'),'Swing, Démo : le filtre, « Tous tes comptes démo » et les seuls comptes démo ('+OD.map(o=>o.k).join(', ')+')');
// Le filtre d'un monde ne touche pas l'autre.
await p.evaluate(()=>swsFiltre('APX-9-C'));await pause(400);
const F1=await p.evaluate(()=>({kD:SWS.kD,k:SWS.k}));
await p.evaluate(()=>jdMondeChoisir('stats','reel',{sansFocus:true}));await pause(500);
const F2=await p.evaluate(()=>({k:(window._swsD||{}).k,txt:((document.querySelector('#sws-verdict .st2-cov')||{}).textContent||'')}));
await p.evaluate(()=>jdMondeChoisir('stats','demo',{sansFocus:true}));await pause(500);
const F3=await p.evaluate(()=>({k:(window._swsD||{}).k,cf:((document.getElementById('sws-cf')||{}).textContent||'').trim()}));
ok(F1.kD==='APX-9-C'&&F1.k==='tous'&&F2.k==='tous'&&F3.k==='APX-9-C'&&/Apex 50K · démo/.test(F3.cf),'Swing : chaque monde garde son filtre de comptes (démo : Apex 50K · démo ; réel : tous)');
await p.evaluate(()=>swsFiltre('tous'));await pause(300);
const RWD=await tour('sws',RUBW,'swsOnglet');
const txtW=RUBW.map(r=>RWD[r].txt).join(' ');
ok(!ATT.reels.some(n=>txtW.includes(n))&&!/Hors compte Minotor/.test(txtW),'Swing, Démo : aucun compte réel, aucune position hors compte');
await shot('swing_demo');
// Au clavier, dans #sws.
await p.evaluate(()=>{swsOnglet('gain');window.scrollTo(0,0)});await pause(200);
await p.focus('#sws .jd-monde[data-page="stats"] [aria-checked="true"]');
await p.keyboard.press('ArrowLeft');await pause(700);
const KW=await p.evaluate(()=>{const a=document.activeElement;return {vue:jdMondeVue('stats'),focus:!!(a&&a.closest&&a.closest('#sws .jd-monde'))&&a.textContent.trim()==='Réel'}});
const RKW=await lire('sws');
ok(KW.vue==='reel'&&KW.focus&&pareil(RKW,REF.sws.gain),'Swing, ← : le réel revient (au caractère près), le focus sur « Réel »');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));

/* ══════════ 7. DM_SEUL : Démo d'office ══════════ */
await p.evaluate(DM_SEUL);
await p.evaluate(()=>{try{localStorage.removeItem('jd-demo')}catch(_){}DMO.ch=null;window._st2T=null});
await ouvrirStats();
const SE=await p.evaluate(()=>({vue:jdMondeVue('stats'),coche:(document.querySelector('#st2 .jd-monde[data-page="stats"] [aria-checked="true"]')||{}).textContent,
  net:+((document.querySelector('#st2-verdict .st2-net')||{}).dataset||{}).v,cov:((document.querySelector('#st2-verdict .st2-cov')||{}).textContent||'').replace(/\s+/g,' ')}));
ok(SE.vue==='demo'&&SE.coche==='Démo','un membre qui n’a que des comptes démo : « Démo » d’office');
ok(SE.net===720&&/5 jours tradés/.test(SE.cov)&&/2 comptes/.test(SE.cov),'DM_SEUL : $'+SE.net+' sur 5 jours tradés, 2 comptes ('+SE.cov+')');
await shot('seul');
await p.locator('#st2 .jd-monde[data-page="stats"] button',{hasText:'Réel'}).click();await pause(700);
const SR=await p.evaluate(()=>({vierge:!!document.getElementById('st2-vierge'),sel:!!document.querySelector('#st2-vierge .jd-monde[data-page="stats"]'),
  h:(document.getElementById('st2-vierge-t')||{}).textContent||'',mot:(document.querySelector('#st2-vierge .st2-s-mot')||{}).textContent}));
ok(SR.vierge&&SR.sel&&/Tes statistiques naîtront de tes séances/.test(SR.h)&&SR.mot==='Stats','DM_SEUL, Réel : la page vierge, le sélecteur reste');
await shot('seul_reel');
// Démo sans séance : la page vierge démo.
await p.evaluate(()=>{const A=getUserData().accounts;Object.keys(A).forEach(k=>{A[k].challenge.days=[]});window._st2T=null;jdMondeChoisir('stats','demo',{sansFocus:true})});await pause(600);
const SV=await p.evaluate(()=>({mot:(document.querySelector('#st2-vierge .st2-s-mot')||{}).textContent,h:(document.getElementById('st2-vierge-t')||{}).textContent||'',
  b:[...document.querySelectorAll('#st2-vierge button')].map(b=>b.textContent.trim())}));
ok(SV.mot==='Démo'&&/statistiques démo/.test(SV.h)&&SV.b.some(t=>/Ajouter un compte démo/.test(t)),'Démo sans séance : la page vierge démo (« Ajouter un compte démo »)');
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await ouvrirStats();
const SWV=await p.evaluate(()=>({sel:!!document.querySelector('#sws .jd-monde[data-page="stats"]'),txt:((document.getElementById('sws')||{}).textContent||'').replace(/\s+/g,' ')}));
ok(SWV.sel&&/démo/i.test(SWV.txt),'Swing, DM_SEUL sans position : la page vierge démo et son sélecteur');
await shot('seul_swing');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));

/* ══════════ 8. Rien de natif, aucun title, rien qui déborde, aucune erreur ══════════ */
await p.evaluate(s=>{userDataCache=JSON.parse(s);window._st2T=null;jdMondeChoisir('stats','demo',{sansFocus:true})},SNAP);
await ouvrirStats();
ok(!(await debord()),'rien ne déborde (Démo)');
const tt=await sansTitle();ok(!tt.length,'aucun title'+(tt.length?' ('+tt.join(', ')+')':''));
ok(await p.evaluate(()=>!document.querySelector('#st2 select:not([hidden]), #sws select:not([hidden]), #st2 input[type=checkbox], #sws input[type=checkbox]')),'aucune liste ni case native');
ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
