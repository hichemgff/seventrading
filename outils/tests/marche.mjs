// « Le marché » des Statistiques (outils/stats/marche-moteur.js et marche-page.*, 25 octobre 2026) : les statistiques du
// Nasdaq 100, du S&P 500, du Dow Jones, du Russell 2000, de l'or, du pétrole, du DAX, du CAC 40, du bitcoin et de l'euro,
// sur 1, 2, 5, 10, 20, 30 ans ou tout l'historique ; à côté de « Mes trades » (et de « Mes positions » en mode Swing).
// Sur des séances fabriquées (marchefab.mjs, sans réseau) :
//   le moteur recalculé à part ici (la performance, la volatilité, les séances en hausse, chaque mois en moyenne, la nature
//   des journées, les jours de la semaine) ; la page (le sélecteur Mes trades · Le marché, la salle et son mot géant, les
//   dix tuiles, la période — 30 ans éteint quand l'historique est plus court —, chaque section, la carte des mois et ses
//   cases au clavier, le sommaire qui suit la lecture, les heures lues seulement quand on y arrive, Comparer les dix
//   marchés et son tri, la liste des marchés, une source muette et « Réessayer », le retour à Mes trades, le mode Swing) ;
//   jamais un conseil, aucune source nommée, rien de natif, aucun title, rien qui déborde, des cibles de 40 px au doigt, le
//   mouvement réduit.
//   node marche.mjs [1440 900]      (et 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {fabSerie,fabHeures,MARCHE_FIN} from './marchefab.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),doigt=W<=860;
const {p,errs,fin}=await ouvrir(8727,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,sel)=>{try{if(sel){const e=await p.$(sel);if(e){await e.screenshot({path:S+'shots/marche_'+n+'_'+W+'.png'});return}}await p.screenshot({path:S+'shots/marche_'+n+'_'+W+'.png'})}catch(e){}};
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};

// ═══ Les séances fabriquées, servies comme api/serie.js ═══
const SER={},HH={},vus={h:{},hh:{}};let muet=null;
const serie=s=>SER[s]||(SER[s]=fabSerie(s));
await p.route(/\/api\/serie\?/,async r=>{const u=new URL(r.request().url()),s=u.searchParams.get('s'),hh=u.searchParams.get('hh')==='1';
  (hh?vus.hh:vus.h)[s]=((hh?vus.hh:vus.h)[s]||0)+1;
  if(muet&&muet===s)return r.fulfill({status:502,contentType:'application/json',body:'{"err":"muet"}'});
  const d=hh?(HH[s]||(HH[s]=fabHeures(s))):serie(s);
  if(!d)return r.fulfill({status:404,contentType:'application/json',body:'{}'});
  await new Promise(x=>setTimeout(x,60));r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(d)})});
await empireGros(p);
await p.evaluate(()=>{try{localStorage.removeItem('jd-stm')}catch(e){};STM.vue='trades';STM.k='nq';STM.per='10';STM.calc={};STM.res={};STM.src={};STM.hh={};STM.hcalc={}});

// ═══ 1. Le moteur, recalculé ici ═══
// Les séances (comme stmPrep, sur des séances qui ont toutes leurs vrais extrêmes et leurs vraies ouvertures).
const seances=(R,ouv)=>{const j0=Math.floor(Date.parse(R.d0+'T12:00:00Z')/864e5);const B=R.c.map((c,i)=>{const jn=j0+R.j[i],d=new Date(jn*864e5);
  return {iso:d.toISOString().slice(0,10),jn,y:d.getUTCFullYear(),m:d.getUTCMonth(),w:d.getUTCDay(),o:R.o[i],h:R.h[i],l:R.l[i],c}});
  B.forEach((b,i)=>{b.pc=i?B[i-1].c:null;b.r=b.pc>0?b.c/b.pc-1:null;const rg=b.h-b.l;
    const vraieO=!(ouv&&b.pc!=null&&Math.abs(b.o-b.pc)<=Math.abs(b.pc)*1e-9);
    b.nat=b.pc>0&&rg>Math.abs(b.c)*1e-6&&vraieO?(Math.abs(b.c-b.o)/rg>=.6?'dir':Math.abs(b.c-b.o)/rg<=.3?'ret':'mix'):null});return B};
const moy=l=>l.reduce((a,b)=>a+b,0)/l.length;
const ecart=l=>{const m=moy(l);return Math.sqrt(l.reduce((a,b)=>a+(b-m)*(b-m),0)/(l.length-1))};
const calc=(B,N,j7)=>{const z=B[B.length-1],cle0=z.y*12+z.m-N*12+1,deb=Math.floor(cle0/12)+'-'+String(cle0%12+1).padStart(2,'0')+'-01';
  const i0=B.findIndex(b=>b.iso>=deb),base=B[i0-1],T=B.slice(i0);
  const lr=T.filter(b=>b.r!=null).map(b=>Math.log(1+b.r)),up=T.filter(b=>b.r>0).length,n=T.filter(b=>b.r!=null).length;
  // les mois : la dernière clôture de chaque mois face à celle du mois d'avant (le mois en cours n'est pas compté)
  const M=[];B.forEach(b=>{const k=b.y*12+b.m;const x=M[M.length-1];if(!x||x.k!==k)M.push({k,m:b.m,c:b.c});else x.c=b.c});
  M.forEach((x,i)=>{x.ret=i&&M[i-1].k===x.k-1?x.c/M[i-1].c-1:null});
  const parM=[...Array(12)].map((_,m)=>{const L=M.filter(x=>x.k>=cle0&&x.m===m&&x.ret!=null&&x.k!==z.y*12+z.m);return L.length?moy(L.map(x=>x.ret)):null});
  const nat=T.filter(b=>b.nat),parW={};T.forEach(b=>{if(b.r==null)return;(parW[b.w]=parW[b.w]||[]).push(b.r)});
  return {deb:B[i0].iso,perf:z.c/base.c-1,vol:ecart(lr)*Math.sqrt(j7?365:252),taux:up/n,up,n,parM,nSeances:T.length,
    dir:nat.filter(b=>b.nat==='dir').length/nat.length,ret:nat.filter(b=>b.nat==='ret').length/nat.length,
    jours:[1,2,3,4,5].map(w=>parW[w]?moy(parW[w]):null),mois:M.filter(x=>x.k>=cle0).length}};
const NQ=seances(serie('^NDX'),true), A10=calc(NQ,10), A1=calc(NQ,1);

await p.evaluate(()=>{window.scrollTo(0,0);switchView('stats')});await pause(2400);

// ═══ 2. Le sélecteur « Mes trades · Le marché » ═══
const v0=await p.evaluate(()=>{const s=document.querySelector('#st2 .stm-vue');return {lab:s&&s.getAttribute('aria-label'),role:s&&s.getAttribute('role'),
  b:[...document.querySelectorAll('#st2 .stm-vue [data-stm-vue]')].map(b=>b.textContent.trim()+':'+b.getAttribute('aria-checked')).join('|')}});
ok(v0.role==='radiogroup'&&v0.b==='Mes trades:true|Le marché:false','à côté du titre des Statistiques : « Mes trades · Le marché » (Mes trades choisi)');
await p.click('#st2 [data-stm-vue="marche"]');
await p.waitForFunction(()=>!!document.querySelector('#stm #stm-bilan.stm-salle'),null,{timeout:20000});await pause(900);
const v1=await p.evaluate(()=>({stm:!document.getElementById('stm').hidden,st2:document.getElementById('st2').hidden,f:document.activeElement&&document.activeElement.getAttribute('data-stm-vue'),
  cle:JSON.parse(localStorage.getItem('jd-stm')||'{}').vue,t:(document.querySelector('#stm h1')||{}).textContent,demande:Object.keys(STM.src).join()}));
ok(v1.stm&&v1.st2&&v1.t==='Statistiques'&&v1.cle==='marche','« Le marché » : la page des marchés à la place de Mes trades, le choix gardé');
ok(v1.demande==='nq','seul le marché choisi est lu en arrivant (le Nasdaq 100) : '+v1.demande);
await shot('haut');

// ═══ 3. Le moteur sur la page ═══
const E=await p.evaluate(()=>{const C=stmCalc('nq','10'),R=C.bilan;return {deb:C.P.deb,perf:R.perf,vol:R.vol,taux:R.taux,up:R.up,n:R.n,nS:R.nSeances,
  parM:C.mois.parM.map(x=>x.moy),dir:C.nature.part.dir,ret:C.nature.part.ret,jours:C.jours.map(x=>x.moy),
  dom:+document.querySelector('#stm-bilan .stm-s-perf .stm-big').getAttribute('data-stm-n'),mot:(document.querySelector('#stm-bilan .stm-s-mot')||{}).textContent}});
const pres=(a,b,t=1e-9)=>a!=null&&b!=null&&Math.abs(a-b)<=t;
ok(E.deb===A10.deb&&pres(E.perf,A10.perf)&&pres(E.dom,A10.perf),'10 ans = les 120 derniers mois (du '+A10.deb+') : la performance depuis la dernière clôture d’avant, '+(A10.perf*100).toFixed(1)+' %');
ok(pres(E.vol,A10.vol)&&E.up===A10.up&&E.n===A10.n&&E.nS===A10.nSeances,'la volatilité ('+(A10.vol*100).toFixed(1)+' % par an), les séances en hausse ('+A10.up+' sur '+A10.n+')');
ok(E.parM.every((v,m)=>v==null?A10.parM[m]==null:pres(v,A10.parM[m],1e-12)),'chaque mois en moyenne (le mois en cours n’est pas compté) : septembre '+(A10.parM[8]*100).toFixed(2)+' %, novembre '+(A10.parM[10]*100).toFixed(2)+' %');
ok(pres(E.dir,A10.dir,1e-12)&&pres(E.ret,A10.ret,1e-12),'la nature des journées : '+(A10.dir*100).toFixed(1)+' % directionnelles (corps ≥ 60 % de l’amplitude), '+(A10.ret*100).toFixed(1)+' % de retracement (≤ 30 %)');
ok(E.jours.every((v,i)=>pres(v,A10.jours[i],1e-12)),'les jours de la semaine, lundi → vendredi');
ok(E.mot==='NQ','le mot géant du pupitre : « NQ » (le seul de la page)');

// ═══ 4. La page : la barre, les tuiles, les sections ═══
const pg=await p.evaluate(()=>{const h=document.getElementById('stm');
  return {secs:[...h.querySelectorAll('section[data-stm-sec]')].map(s=>s.id.slice(4)).join(),nav:[...h.querySelectorAll('.stm-nav [data-stm-nav]')].map(b=>b.getAttribute('data-stm-nav')).join(),
    tu:[...h.querySelectorAll('.stm-mk .stm-tu')].map(b=>b.getAttribute('data-stm-k')+(b.getAttribute('aria-checked')==='true'?'*':'')).join(),
    per:[...h.querySelectorAll('.stm-per [data-stm-per]')].map(b=>b.textContent+(b.getAttribute('aria-checked')==='true'?'*':'')+(b.getAttribute('aria-disabled')==='true'?'!':'')).join('|'),
    mots:h.querySelectorAll('.stm-s-mot').length,pied:(h.querySelector('.stm-pied')||{}).textContent||'',
    cases:h.querySelectorAll('#stm-mois button.stm-mc[data-r]').length,ans:h.querySelectorAll('#stm-mois .stm-mc.an[data-r]').length,
    mo:[...h.querySelectorAll('#stm-mois .stm-mc.cours')].length}});
ok(pg.secs==='bilan,strat,mois,jours,nature,ampl,gaps,heures,suites,records,comparer'&&pg.nav===pg.secs,'toutes les sections l’une sous l’autre, et le sommaire : '+pg.nav);
ok(pg.tu==='nq*,es,ym,rty,gc,cl,dax,cac,btc,eur','les dix marchés en tuiles (le Nasdaq 100 choisi)');
ok(pg.per==='1 an|2 ans|5 ans|10 ans*|20 ans|30 ans!|Tout','la période : 1 an → Tout, 10 ans par défaut ; 30 ans éteint pour 27 ans d’historique : '+pg.per);
ok(pg.cases===A10.mois&&pg.ans===11&&pg.mo===1,'la carte des mois : une case par mois de la période ('+pg.cases+'), le total de chaque année ('+pg.ans+'), le mois en cours marqué ('+pg.mo+')');
ok(/jamais une prévision ni un conseil/.test(pg.pied),'le pied : « une lecture du passé, jamais une prévision ni un conseil d’achat ou de vente »');
const txt=await p.evaluate(()=>document.getElementById('stm').innerText+' '+(STM.tips||[]).join(' ').replace(/<[^>]+>/g,' '));
ok(!/\b(achète|achetez|vends|vendez|il faut (acheter|vendre)|achat conseillé)\b/i.test(txt.replace(/conseil d’achat ou de vente/g,'')),'jamais un conseil d’achat ou de vente');
ok(!/Yahoo|TradingView|Forex Factory|FinancialJuice/i.test(txt),'aucune source nommée à l’écran ni dans les bulles');
ok(!/NaN|undefined|Infinity|\[object|null\b/.test(txt),'rien de cassé dans le texte (NaN, undefined…)');

// ═══ 5. Le sommaire : un clic amène la section sous la barre ; il suit la lecture ═══
const posee=async()=>{await pause(500);for(let i=0,y0=-1;i<24;i++){const y=await p.evaluate(()=>scrollY);if(y===y0)break;y0=y;await pause(250)}};
const navOn=()=>p.evaluate(()=>[...document.querySelectorAll('#stm .stm-nav [data-stm-nav].on')].map(b=>b.getAttribute('data-stm-nav')).join());
const sousBarre=id=>p.evaluate(id=>{const s=document.getElementById('stm-'+id),d=document.querySelector('#stm .stm-dock')||document.querySelector('#stm .stm-barre');
  const r=s.getBoundingClientRect(),b=d.getBoundingClientRect();return {top:Math.round(r.top),bas:Math.round(b.bottom)}},id);
await p.click('#stm .stm-nav [data-stm-nav="nature"]');await posee();
const n1=await sousBarre('nature');
ok(n1.top>=n1.bas-2&&n1.top<=n1.bas+48&&(await navOn())==='nature','« La nature des séances » vient sous la barre ('+n1.top+' / '+n1.bas+'), le sommaire s’y pose');
await shot('nature','#stm-nature');
await p.evaluate(()=>{const s=document.getElementById('stm-ampl');window.scrollTo(0,s.getBoundingClientRect().top+scrollY-200)});await pause(1200);
ok((await navOn())==='ampl','en défilant, le sommaire suit la section lue (« L’amplitude »)');

// ═══ 6. Les heures : lues seulement quand on y arrive ═══
const hh0=vus.hh['^NDX']||0;
await p.click('#stm .stm-nav [data-stm-nav="heures"]');await posee();
await p.waitForFunction(()=>!document.querySelector('#stm-heures .stm-hh-att'),null,{timeout:15000}).catch(()=>{});await pause(400);
const hr=await p.evaluate(()=>({att:!!document.querySelector('#stm-heures .stm-hh-att'),rep:(document.querySelector('#stm-heures .stm-rep')||{}).textContent||''}));
ok(hh0<=1&&(vus.hh['^NDX']||0)===1&&!hr.att&&/première heure/.test(hr.rep),'les bougies d’une heure lues une seule fois (pour ta stratégie et pour les heures) : « '+hr.rep.slice(0,90)+'… »');
await shot('heures','#stm-heures');

// ═══ 7. La carte des mois : la bulle et le clavier ═══
await p.click('#stm .stm-nav [data-stm-nav="mois"]');await posee();
const c0=await p.evaluate(()=>{const c=document.querySelector('#stm-mois .stm-mc[tabindex="0"]');c.focus();return {r:c.getAttribute('data-r'),c:c.getAttribute('data-c')}});
await p.keyboard.press('ArrowRight');await pause(80);
const c1=await p.evaluate(()=>{const a=document.activeElement;return {r:a.getAttribute('data-r'),c:a.getAttribute('data-c'),tt:document.getElementById('stm-tt').classList.contains('on'),t:document.getElementById('stm-tt').textContent}});
await p.keyboard.press('ArrowDown');await pause(80);
const c2=await p.evaluate(()=>({r:document.activeElement.getAttribute('data-r'),c:document.activeElement.getAttribute('data-c')}));
ok(+c1.c===+c0.c+1&&c1.r===c0.r&&+c2.r===+c0.r+1,'les cases au clavier : → le mois suivant, ↓ l’année d’avant');
ok(c1.tt&&/[0-9]{4}/.test(c1.t)&&/%/.test(c1.t),'la case qui a le focus montre sa bulle (le mois, son rendement)');
await shot('mois','#stm-mois');

// ═══ 8. La période ═══
await p.evaluate(()=>window.scrollTo(0,0));await pause(300);
await p.click('#stm .stm-per [data-stm-per="1"]');await pause(900);
const P1=await p.evaluate(()=>({per:STM.per,dom:+document.querySelector('#stm-bilan .stm-s-perf .stm-big').getAttribute('data-stm-n'),
  cases:document.querySelectorAll('#stm-mois button.stm-mc[data-r]').length,cle:JSON.parse(localStorage.getItem('jd-stm')).per}));
ok(P1.per==='1'&&pres(P1.dom,A1.perf)&&P1.cases===12&&P1.cle==='1','1 an : les 12 derniers mois (du '+A1.deb+'), '+(A1.perf*100).toFixed(1)+' %, douze cases, gardé');
await p.focus('#stm .stm-per [data-stm-per="1"]');await p.keyboard.press('ArrowRight');await pause(900);
ok(await p.evaluate(()=>STM.per==='2'&&document.activeElement&&document.activeElement.getAttribute('data-stm-per')==='2'),'au clavier, → passe à 2 ans (le focus suit)');

// ═══ 9. Un autre marché : l'or (sans gaps d'ouverture, 30 ans éteint) ═══
await p.click('#stm .stm-tu[data-stm-k="gc"]');
await p.waitForFunction(()=>STM.k==='gc'&&!!document.querySelector('#stm #stm-bilan.stm-salle'),null,{timeout:15000});await pause(600);
const gc=await p.evaluate(()=>({mot:document.querySelector('#stm-bilan .stm-s-mot').textContent,n:document.querySelector('#stm-bilan .stm-s-n').textContent,
  t30:(document.querySelector('#stm .stm-per [data-stm-per="30"]')||{}).getAttribute&&document.querySelector('#stm .stm-per [data-stm-per="30"]').getAttribute('aria-disabled'),
  gaps:!!document.getElementById('stm-gaps'),navGaps:!!document.querySelector('#stm .stm-nav [data-stm-nav="gaps"]')}));
ok(gc.mot==='GC'&&gc.n==='Or','l’or : « Or », son mot géant « GC »');
ok(gc.t30==='true'&&!gc.gaps&&!gc.navGaps,'26 ans d’historique : 30 ans éteint ; un future qui traite toute la nuit n’a pas de section des gaps');
// la liste des marchés (le bouton de la barre)
await p.click('#stm [data-stm-act="marches"]');await pause(250);
const pop=await p.evaluate(()=>{const q=document.getElementById('stm-pop');return q?{role:q.getAttribute('role'),n:q.querySelectorAll('[role=option]').length,on:(q.querySelector('[aria-selected="true"]')||{}).getAttribute&&q.querySelector('[aria-selected="true"]').getAttribute('data-stm-k'),f:document.activeElement&&document.activeElement.getAttribute('data-stm-k')}:null});
ok(!!pop&&pop.role==='listbox'&&pop.n===10&&pop.on==='gc','« Changer de marché » : la liste maison des dix, rangés par groupe');
await p.keyboard.press('Escape');await pause(150);
ok(await p.evaluate(()=>!document.getElementById('stm-pop')&&document.activeElement&&document.activeElement.getAttribute('data-stm-act')==='marches'),'Échap ferme la liste et rend le focus au bouton');

// ═══ 10. Comparer les marchés : les dix, lus en y arrivant ; le tri ═══
await p.click('#stm .stm-nav [data-stm-nav="comparer"]');await posee();
await p.waitForFunction(()=>document.querySelectorAll('#stm-comparer table.stm-ct tbody tr').length===10,null,{timeout:30000}).catch(()=>{});await pause(500);
const cp=await p.evaluate(()=>({rows:[...document.querySelectorAll('#stm-comparer table.stm-ct tbody tr')].map(t=>t.querySelector('[data-stm-k]').getAttribute('data-stm-k')),
  tri:(document.querySelector('#stm-comparer th[aria-sort]')||{}).textContent||'',cagr:STM_INSTR.map(I=>stmResumeDe(I.k)).filter(Boolean).sort((a,b)=>b.cagr-a.cagr).map(r=>r.I.k)}));
ok(cp.rows.length===10&&cp.rows.join()===cp.cagr.join(),'les dix marchés côte à côte, rangés par ce qu’ils ont fait par an : '+cp.rows.join(', '));
await p.click('#stm-comparer [data-stm-tri="vol"]');await pause(400);
const cp2=await p.evaluate(()=>({rows:[...document.querySelectorAll('#stm-comparer table.stm-ct tbody tr')].map(t=>t.querySelector('[data-stm-k]').getAttribute('data-stm-k')),
  att:STM_INSTR.map(I=>stmResumeDe(I.k)).filter(Boolean).sort((a,b)=>b.vol-a.vol).map(r=>r.I.k),s:(document.querySelector('#stm-comparer th[aria-sort]')||{}).getAttribute('aria-sort')}));
ok(cp2.rows.join()===cp2.att.join()&&cp2.s==='descending','un clic sur « Volatilité » range par volatilité (du plus agité au plus calme)');
await shot('comparer','#stm-comparer');

// ═══ 11. Une source muette : la page le dit, « Réessayer » ═══
muet='^RUT';
await p.evaluate(()=>{delete STM.src.rty;STM.kAtt=null;window.scrollTo(0,0)});await pause(200);
await p.click('#stm .stm-tu[data-stm-k="rty"]');
await p.waitForFunction(()=>!!document.querySelector('#stm [data-stm-act="reessayer"]')||STM.src.rty&&STM.src.rty.err,null,{timeout:15000}).catch(()=>{});await pause(600);
const mu=await p.evaluate(()=>({k:STM.k,att:STM.kAtt,err:!!(STM.src.rty&&STM.src.rty.err),btn:!!document.querySelector('#stm [data-stm-act="reessayer"]'),gc:document.querySelector('#stm-bilan .stm-s-n')&&document.querySelector('#stm-bilan .stm-s-n').textContent}));
ok(mu.err&&(mu.btn||mu.gc==='Or'),'une source muette : le marché d’avant reste à l’écran, ou « L’historique n’arrive pas » et « Réessayer »');
muet=null;
if(mu.btn)await p.click('#stm [data-stm-act="reessayer"]');else await p.click('#stm .stm-tu[data-stm-k="rty"]');
await p.waitForFunction(()=>STM.k==='rty'&&!!document.querySelector('#stm #stm-bilan.stm-salle'),null,{timeout:15000}).catch(()=>{});await pause(400);
ok(await p.evaluate(()=>STM.k==='rty'&&document.querySelector('#stm-bilan .stm-s-n').textContent==='Russell 2000'),'la source revenue : le Russell 2000');

// ═══ 12. Rien de natif, rien qui déborde, des cibles de 40 px au doigt ═══
await p.evaluate(()=>{document.querySelectorAll('#stm .stm-rv').forEach(s=>s.classList.add('vu','fini'));window.scrollTo(0,0)});await pause(300);
ok(await p.evaluate(()=>!document.querySelector('#view-stats [title],#view-stats select,#view-stats input,#view-stats textarea,#stm [title]')),'aucun title, rien de natif');
const deb=await p.evaluate(()=>[...document.querySelectorAll('#stm *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.stm-mk,.stm-nav-in,.stm-per,[data-stm-rail],.stm-ct-w,.stm-mg-w,.stm-co-w,.stm-jr,.stm-hr,.stm-s-mot')}).map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+Math.round(e.getBoundingClientRect().right)).slice(0,8));
ok(!deb.length,'rien ne déborde à '+W+' px'+(deb.length?' : '+deb.join(' ; '):''));
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pas de défilement horizontal de la page');
if(doigt){
  const petits=await p.evaluate(()=>[...document.querySelectorAll('#stm button,#stm [role=radio]')].filter(b=>{if(b.closest('[hidden]')||!b.offsetParent||b.classList.contains('stm-mc'))return false;
    const r=b.getBoundingClientRect();return r.width&&(r.height<39.5||r.width<39.5)}).map(b=>(b.textContent.trim()||b.getAttribute('aria-label')||b.className).slice(0,24)+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)).slice(0,8));
  // (les cases de la carte des mois : 120 mois sur l'écran d'un téléphone, comme la vue de l'année du Calendrier d'Apple ;
  // un toucher montre leur bulle)
  ok(!petits.length,'au doigt, cibles d’au moins 40 px (hors cases de la carte des mois)'+(petits.length?' : '+petits.join(' | '):''));
}
await shot('page');

// ═══ 13. Le mouvement réduit : tout est là d'emblée ═══
const calme=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');window.stEntree=1;STM.vus={};stmRendre();await new Promise(r=>setTimeout(r,250));
  const an=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#stm')&&a.playState==='running'});
  const r={an:an.length,caches:[...document.querySelectorAll('#stm .stm-pl')].filter(e=>+getComputedStyle(e).opacity<1).length};
  document.documentElement.classList.remove('v2-calme');return r});
ok(calme.an===0&&calme.caches===0,'mouvement réduit : aucune animation ('+calme.an+'), toutes les sections là');

// ═══ 14. Retour à « Mes trades » ═══
await p.click('#stm [data-stm-vue="trades"]');await pause(1500);
ok(await p.evaluate(()=>document.getElementById('stm').hidden&&!document.getElementById('st2').hidden&&!!document.querySelector('#st2 .st2-nav [data-nav]')&&JSON.parse(localStorage.getItem('jd-stm')).vue==='trades'),'« Mes trades » : la page de tes trades revient, le choix gardé');

// ═══ 15. En mode Swing : « Mes positions · Le marché » ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('stats')});await pause(2000);
const sw=await p.evaluate(()=>{const h=document.getElementById('sws');return {vis:!!h&&!h.hidden,b:[...document.querySelectorAll('#sws .stm-vue [data-stm-vue]')].map(b=>b.textContent.trim()).join('·')}});
ok(sw.vis&&sw.b==='Mes positions·Le marché','en mode Swing : « Mes positions · Le marché » à côté du titre');
await p.click('#sws [data-stm-vue="marche"]');await pause(1500);
const sw2=await p.evaluate(()=>({stm:!document.getElementById('stm').hidden,sws:document.getElementById('sws').hidden,b:[...document.querySelectorAll('#stm .stm-vue [data-stm-vue]')].map(b=>b.textContent.trim()).join('·')}));
ok(sw2.stm&&sw2.sws&&sw2.b==='Mes positions·Le marché','« Le marché » depuis le Swing, puis « Mes positions » y ramène');
await p.click('#stm [data-stm-vue="trades"]');await pause(1500);
ok(await p.evaluate(()=>!document.getElementById('sws').hidden&&document.getElementById('stm').hidden),'retour aux statistiques de tes positions');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));

ok(!natives.length,'aucune fenêtre native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.join(' | '):''));
await fin();
