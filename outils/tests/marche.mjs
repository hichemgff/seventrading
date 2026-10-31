// « Le marché » des Statistiques (outils/stats/marche-moteur.js et marche-page.*, 25 octobre 2026 ; refait le 31 octobre 2026,
// étape 8 du cahier des Statistiques) : les statistiques du Nasdaq 100, du S&P 500, du Dow Jones, du Russell 2000, de l'or, du
// pétrole, du DAX, du CAC 40, du bitcoin et de l'euro, sur 1, 2, 5, 10, 20, 30 ans ou tout l'historique ; à côté de « Mes
// trades » (et de « Mes positions » en mode Swing).
// Sur des séances fabriquées (marchefab.mjs, sans réseau) :
//   le moteur recalculé à part ici (la performance, la volatilité, les séances en hausse, chaque mois en moyenne, la nature
//   des journées, les jours de la semaine) ; la page (le sélecteur Mes trades · Le marché, la salle et son mot géant, les
//   dix tuiles, la période — 30 ans éteint quand l'historique est plus court —, chaque partie, la carte des mois et ses
//   cases au clavier, le sommaire qui suit la lecture, Comparer les dix marchés et son tri, la liste des marchés, une source
//   muette et « Réessayer », le retour à Mes trades, le mode Swing) ; la refonte : les onze noms courts du sommaire dans la
//   barre à 1 440, les parties repliées par défaut (sauf le bilan, ta stratégie, les mois et la nature des séances), leur
//   question et leur réponse en vue, l'ouverture qui les dessine et qui reste (jd-stm) — les heures lisent leurs bougies à ce
//   moment —, le sommaire qui déplie la partie visée, les lectures repliées dans une partie, Comparer en neuf colonnes sans
//   débordement à 1 440 et « Qui bouge avec qui » replié, les mots retirés absents de la vue, « directionnelle » et
//   « retracement » soulignés, les deux signes (souligné, ⓘ), la bulle au doigt sans minuterie et la fiche au second
//   toucher ; au téléphone, l'en-tête, la rangée collée qui s'efface en lisant, les feuilles du sommaire et des périodes ;
//   jamais un conseil, aucune source nommée, rien de natif, aucun title, rien qui déborde, des cibles de 40 px au doigt, le
//   mouvement réduit.
//   node marche.mjs [1440 900]      (et 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {fabSerie,fabHeures,fabFutur,MARCHE_FIN} from './marchefab.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),doigt=W<=860,mob=W<=640;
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
  const d=hh?(HH[s]||(HH[s]=fabHeures(s)||fabFutur(s))):serie(s);
  if(!d)return r.fulfill({status:404,contentType:'application/json',body:'{}'});
  await new Promise(x=>setTimeout(x,60));r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(d)})});
await empireGros(p);
await p.evaluate(()=>{try{localStorage.removeItem('jd-stm')}catch(e){};STM.vue='trades';STM.k='nq';STM.per='10';STM.calc={};STM.res={};STM.src={};STM.hh={};STM.hcalc={};STM.ouv={}});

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

// ═══ 4. La page : la barre, les tuiles, les parties ═══
// Le sommaire : à l'ordinateur, les onze boutons de la barre ; au téléphone, la feuille du sommaire (la rangée collée).
const somm=async()=>{
  if(!mob)return p.evaluate(()=>[...document.querySelectorAll('#stm .stm-nav [data-stm-nav]')].map(b=>({id:b.getAttribute('data-stm-nav'),t:b.textContent.trim(),lab:b.getAttribute('aria-label')})));
  await p.click('#stm .stm-dk-somm');await pause(250);
  const L=await p.evaluate(()=>[...document.querySelectorAll('#stm-pop [data-stm-nav]')].map(b=>({id:b.getAttribute('data-stm-nav'),t:(b.querySelector('b')||{}).textContent,em:(b.querySelector('em')||{}).textContent||'',on:b.getAttribute('aria-selected')})));
  await p.keyboard.press('Escape');await pause(150);return L};
const pg=await p.evaluate(()=>{const h=document.getElementById('stm');
  return {secs:[...h.querySelectorAll('section[data-stm-sec]')].map(s=>s.id.slice(4)).join(),
    tu:[...h.querySelectorAll('.stm-mk .stm-tu')].map(b=>b.getAttribute('data-stm-k')+(b.getAttribute('aria-checked')==='true'?'*':'')).join(),
    per:[...h.querySelectorAll('.stm-per [data-stm-per]')].map(b=>b.textContent+(b.getAttribute('aria-checked')==='true'?'*':'')+(b.getAttribute('aria-disabled')==='true'?'!':'')).join('|'),
    mots:h.querySelectorAll('.stm-s-mot').length,pied:(h.querySelector('.stm-pied')||{}).textContent||'',
    cases:h.querySelectorAll('#stm-mois button.stm-mc[data-r]').length,ans:h.querySelectorAll('#stm-mois .stm-mc.an[data-r]').length,
    mo:[...h.querySelectorAll('#stm-mois .stm-mc.cours')].length}});
const SM=await somm();
ok(pg.secs==='bilan,strat,mois,jours,nature,ampl,gaps,heures,suites,records,comparer'&&SM.map(x=>x.id).join()===pg.secs,'toutes les parties l’une sous l’autre, et le sommaire : '+SM.map(x=>x.id).join());
ok(SM.map(x=>x.t).join('·')===(mob?'Le bilan·Pour ta stratégie·Les mois·Les jours·La nature des séances·Le mouvement d’une séance·Les gaps·Les heures·Séries et réactions·Les records·Comparer les marchés'
  :'Bilan·Stratégie·Mois·Jours·Nature·Mouvement·Gaps·Heures·Séries·Records·Comparer'),mob?'au téléphone, la feuille du sommaire : chaque partie par son nom':'le sommaire et ses onze noms courts : '+SM.map(x=>x.t).join(' · '));
if(mob)ok(SM.filter(x=>x.em.trim()).length>=10&&SM.filter(x=>x.on==='true').map(x=>x.id).join()==='bilan','la feuille du sommaire : la réponse courte de chaque partie, une coche sur la partie lue (« '+SM[2].em+' »)');
else{
  ok(SM.every(x=>x.lab&&x.lab!==x.t)&&SM[5].lab==='Le mouvement d’une séance','le nom long de chaque partie dans son libellé accessible (« '+SM[5].lab+' »)');
  const nv=await p.evaluate(()=>{const n=document.querySelector('#stm .stm-nav-in'),r=n.getBoundingClientRect(),L=[...n.querySelectorAll('[data-stm-nav]')];
    return {sw:n.scrollWidth,cw:n.clientWidth,dedans:L.filter(b=>{const q=b.getBoundingClientRect();return q.left>=r.left-1&&q.right<=r.right+1}).length,n:L.length}});
  ok(nv.n===11&&nv.dedans===11&&nv.sw<=nv.cw+1,'les onze boutons du sommaire tiennent dans la barre à '+W+' px ('+nv.sw+' / '+nv.cw+' px)');
}
ok(pg.tu==='nq*,es,ym,rty,gc,cl,dax,cac,btc,eur','les dix marchés en tuiles (le Nasdaq 100 choisi)');
if(!mob)ok(pg.per==='1 an|2 ans|5 ans|10 ans*|20 ans|30 ans!|Tout','la période : 1 an → Tout, 10 ans par défaut ; 30 ans éteint pour 27 ans d’historique : '+pg.per);
ok(pg.cases===A10.mois&&pg.ans===11&&pg.mo===1,'la carte des mois : une case par mois de la période ('+pg.cases+'), le total de chaque année ('+pg.ans+'), le mois en cours marqué ('+pg.mo+')');
ok(/jamais une prévision ni un conseil/.test(pg.pied),'le pied : « une lecture du passé, jamais une prévision ni un conseil d’achat ou de vente »');
// Les parties repliées : la question (un bouton, aria-expanded) et la réponse en vue, le corps pas encore dessiné.
const RP=await p.evaluate(()=>[...document.querySelectorAll('#stm section[data-stm-sec]')].map(s=>{const b=s.querySelector(':scope>.stm-pl-h .stm-rp-b'),c=s.querySelector(':scope>.stm-rp-c'),r=s.querySelector(':scope>.stm-rep,:scope .stm-pl-hh>.stm-rep');
  return {id:s.id.slice(4),rp:!!b,exp:b&&b.getAttribute('aria-expanded'),ctl:b&&b.getAttribute('aria-controls')===(c&&c.id),vide:!!c&&c.hidden&&!c.children.length,rep:!!r&&r.offsetHeight>0&&r.textContent.trim().length>20,
    horsBouton:!!r&&!r.closest('button'),pDansB:!!(b&&b.querySelector('p,[tabindex],.stm-def'))}}));
const replies=RP.filter(x=>x.rp).map(x=>x.id).join();
ok(replies==='jours,ampl,gaps,heures,suites,records,comparer','repliées par défaut : '+replies+' (le bilan, ta stratégie, les mois et la nature des séances restent ouverts)');
ok(RP.filter(x=>x.rp).every(x=>x.exp==='false'&&x.ctl&&x.vide&&x.rep&&x.horsBouton&&!x.pDansB),'chacune : sa question en bouton (aria-expanded, aria-controls), sa réponse en vue hors du bouton, le corps pas encore dessiné');
ok(RP.filter(x=>x.id!=='bilan').every(x=>x.rep),'chaque partie garde sa réponse en une phrase en vue (le bilan : son pupitre)');
// Dans les parties ouvertes, les lectures repliées : « novembre → avril » dans les mois, cinq lectures dans la nature.
const RG=await p.evaluate(()=>({mois:[...document.querySelectorAll('#stm-mois .stm-rg2')].map(x=>x.id.slice(6)).join(),nature:[...document.querySelectorAll('#stm-nature .stm-rg2')].map(x=>x.id.slice(6)).join(),
  lec:[...document.querySelectorAll('#stm-nature .stm-rg2')].every(x=>{const l=x.querySelector(':scope>.stm-lec');return l&&l.textContent.trim().length>15&&!l.closest('button')}),
  corps:[...document.querySelectorAll('#stm .stm-rg2-c')].every(c=>c.hidden&&!c.children.length),barre:!!document.querySelector('#stm-nature .stm-nat-b'),
  cartes:[...document.querySelectorAll('#stm-nature .stm-nat-c em')].map(x=>x.textContent).join(' · ')}));
ok(RG.mois==='mois-sem'&&RG.nature==='nature-clv,nature-rend,nature-lend,nature-ser,nature-ans'&&RG.lec&&RG.corps,'les lectures repliées dans une partie, leur conclusion en vue : '+RG.mois+' ; '+RG.nature);
ok(RG.barre&&RG.cartes==='va dans un sens et y reste · entre les deux · part loin puis revient près de son ouverture','la nature des séances : la barre des parts et, dessous, leurs étiquettes : '+RG.cartes);
const txt=await p.evaluate(()=>document.getElementById('stm').innerText+' '+(STM.tips||[]).join(' ').replace(/<[^>]+>/g,' '));
ok(!/\b(achète|achetez|vends|vendez|il faut (acheter|vendre)|achat conseillé)\b/i.test(txt.replace(/conseil d’achat ou de vente/g,'')),'jamais un conseil d’achat ou de vente');
ok(!/Yahoo|TradingView|Forex Factory|FinancialJuice/i.test(txt),'aucune source nommée à l’écran ni dans les bulles');
ok(!/NaN|undefined|Infinity|\[object|null\b/.test(txt),'rien de cassé dans le texte (NaN, undefined…)');

// ═══ 5. Le sommaire : un clic amène la partie sous la barre ; il suit la lecture ═══
const posee=async()=>{await pause(500);for(let i=0,y0=-1;i<24;i++){const y=await p.evaluate(()=>scrollY);if(y===y0)break;y0=y;await pause(250)}};
const aller=async id=>{if(mob){await p.click('#stm .stm-dk-somm');await pause(250);await p.click('#stm-pop [data-stm-nav="'+id+'"]')}else await p.click('#stm .stm-nav [data-stm-nav="'+id+'"]');await posee()};
const navOn=()=>p.evaluate(()=>{const b=document.querySelector('#stm .stm-nav [data-stm-nav].on');return b?b.getAttribute('data-stm-nav'):STM.cour});
const sousBarre=id=>p.evaluate(id=>{const s=document.getElementById('stm-'+id),d=document.querySelector('#stm .stm-dock')||document.querySelector('#stm .stm-barre');
  const r=s.getBoundingClientRect(),b=d.getBoundingClientRect();return {top:Math.round(r.top),bas:Math.round(b.bottom)}},id);
await aller('nature');
const n1=await sousBarre('nature');
ok(n1.top>=n1.bas-2&&n1.top<=n1.bas+48&&(await navOn())==='nature','« La nature des séances » vient sous la barre ('+n1.top+' / '+n1.bas+'), le sommaire s’y pose');
await shot('nature','#stm-nature');
await p.evaluate(m=>{const s=document.getElementById('stm-ampl');window.scrollTo(0,s.getBoundingClientRect().top+scrollY-(m?100:200))},mob);await pause(1200);
ok((await navOn())==='ampl','en défilant, le sommaire suit la partie lue (« Le mouvement d’une séance »)');
// Le sommaire déplie la partie qu'il vise, et elle le reste (jd-stm).
await aller('records');
const rc=await p.evaluate(()=>({exp:document.querySelector('#stm-records .stm-rp-b').getAttribute('aria-expanded'),corps:document.querySelectorAll('#stm-records .stm-rp-c .stm-rc li').length,
  cle:(JSON.parse(localStorage.getItem('jd-stm')||'{}').ouv||{}).records,f:document.activeElement&&document.activeElement.getAttribute('data-stm-ouv')}));
const r1=await sousBarre('records');
ok(rc.exp==='true'&&rc.corps>=10&&rc.cle===1&&r1.top>=r1.bas-2&&r1.top<=r1.bas+48,'le sommaire déplie « Les records » avant d’y descendre (ouverte, gardée dans jd-stm, sous la barre : '+r1.top+' / '+r1.bas+')');
ok(rc.f==='records','le focus va à la question de la partie');
// Un clic sur la question la replie (au milieu de la page : « Les jours ») ; le bouton reste où il était à l'écran.
await aller('jours');
const y0=await p.evaluate(()=>Math.round(document.querySelector('#stm-jours .stm-rp-b').getBoundingClientRect().top));
await p.click('#stm-jours .stm-rp-b');await pause(300);
const rf=await p.evaluate(()=>({exp:document.querySelector('#stm-jours .stm-rp-b').getAttribute('aria-expanded'),vide:!document.querySelector('#stm-jours .stm-rp-c').children.length,
  y:Math.round(document.querySelector('#stm-jours .stm-rp-b').getBoundingClientRect().top),cle:(JSON.parse(localStorage.getItem('jd-stm')||'{}').ouv||{}).jours,f:document.activeElement&&document.activeElement.getAttribute('data-stm-ouv')}));
ok(rf.exp==='false'&&rf.vide&&rf.cle===undefined&&Math.abs(rf.y-y0)<=2&&rf.f==='jours','un clic replie la partie : son corps s’efface, le bouton reste à sa place ('+y0+' → '+rf.y+') et garde le focus');
await p.keyboard.press('Enter');await pause(300);
ok(await p.evaluate(()=>document.querySelector('#stm-jours .stm-rp-b').getAttribute('aria-expanded')==='true'&&document.querySelectorAll('#stm-jours .stm-jc').length===5),'au clavier, Entrée la déplie de nouveau');
await p.keyboard.press('Enter');await pause(200);

// ═══ 6. Les heures : la partie ouverte par le sommaire les dessine (lues une seule fois, avec ta stratégie) ═══
const hh0=vus.hh['^NDX']||0;
await aller('heures');
await p.waitForFunction(()=>!document.querySelector('#stm-heures .stm-hh-att')&&document.querySelector('#stm-heures .stm-hr-c'),null,{timeout:15000}).catch(()=>{});await pause(400);
const hr=await p.evaluate(()=>({att:!!document.querySelector('#stm-heures .stm-hh-att'),cols:document.querySelectorAll('#stm-heures .stm-hr-c').length,rep:(document.querySelector('#stm-heures .stm-rep')||{}).textContent||''}));
ok(hh0<=1&&(vus.hh['^NDX']||0)===1&&!hr.att&&hr.cols>=5&&/première heure/.test(hr.rep),'les bougies d’une heure lues une seule fois (pour ta stratégie et pour les heures), la partie dessinée ('+hr.cols+' heures) : « '+hr.rep.slice(0,80)+'… »');
await shot('heures','#stm-heures');

// ═══ 7. La carte des mois : la bulle et le clavier ═══
await aller('mois');
const c0=await p.evaluate(()=>{const c=document.querySelector('#stm-mois .stm-mc[tabindex="0"]');c.focus();return {r:c.getAttribute('data-r'),c:c.getAttribute('data-c')}});
await p.keyboard.press('ArrowRight');await pause(80);
const c1=await p.evaluate(()=>{const a=document.activeElement;return {r:a.getAttribute('data-r'),c:a.getAttribute('data-c'),tt:document.getElementById('stm-tt').classList.contains('on'),t:document.getElementById('stm-tt').textContent}});
await p.keyboard.press('ArrowDown');await pause(80);
const c2=await p.evaluate(()=>({r:document.activeElement.getAttribute('data-r'),c:document.activeElement.getAttribute('data-c')}));
ok(+c1.c===+c0.c+1&&c1.r===c0.r&&+c2.r===+c0.r+1,'les cases au clavier : → le mois suivant, ↓ l’année d’avant');
ok(c1.tt&&/[0-9]{4}/.test(c1.t)&&/%/.test(c1.t),'la case qui a le focus montre sa bulle (le mois, son rendement)');
await p.keyboard.press('Escape');await pause(80);
ok(await p.evaluate(()=>!document.getElementById('stm-tt').classList.contains('on')),'Échap ferme la bulle');
await shot('mois','#stm-mois');

// ═══ 8. Les deux signes : le souligné d'une définition, le ⓘ d'une explication ═══
const SG=await p.evaluate(()=>{const st=e=>getComputedStyle(e);
  const defs=[...document.querySelectorAll('#stm-nature .stm-rep .stm-def')].map(d=>({t:d.textContent,s:st(d).textDecorationStyle,l:st(d).textDecorationLine,r:d.getAttribute('role'),ti:d.getAttribute('tabindex'),f:d.getAttribute('data-fiche'),lab:d.getAttribute('aria-label')}));
  const vol=document.querySelector('#stm-bilan .stm-kc .stm-def');
  const pq=[...document.querySelectorAll('#stm .stm-tt-t')].filter(t=>t.querySelector('svg.stm-pq'));
  return {defs,vol:vol?{t:vol.textContent,s:st(vol).textDecorationStyle,role:vol.getAttribute('role'),ti:vol.getAttribute('tabindex'),fiche:vol.closest('[data-fiche]')&&vol.closest('[data-fiche]').getAttribute('data-fiche')}:null,
    pq:pq.length,pqTip:pq.every(t=>t.hasAttribute('data-sm')&&t.getAttribute('tabindex')==='0'),pqGris:pq.length?st(pq[0].querySelector('svg.stm-pq')).color:'',
    dansBouton:document.querySelectorAll('#stm button .stm-def,#stm button .stm-tt-t,#stm button [tabindex="0"]').length,
    cours:!!document.querySelector('#stm-bilan .stm-cb-h .stm-tt-t'),gap:!!document.querySelector('#stm-gaps .stm-rep .stm-def[data-fiche="gap"]')}});
const dirD=SG.defs.find(d=>/directionnelle/.test(d.t)),retD=SG.defs.find(d=>/retracement/.test(d.t));
ok(dirD&&retD&&[dirD,retD].every(d=>d.s==='dotted'&&/underline/.test(d.l)&&d.r==='button'&&d.ti==='0'),'« directionnelle » et « retracement » en vue, soulignés en pointillés (focusables : leur définition) : '+SG.defs.map(d=>d.t).join(', '));
ok(retD&&retD.f==='retracement'&&dirD&&!dirD.f&&/définition/.test(dirD.lab),'« retracement » mène à sa fiche du dictionnaire ; « directionnelle » n’en a pas : sa bulle seule');
ok(SG.vol&&SG.vol.t==='Volatilité'&&SG.vol.s==='dotted'&&!SG.vol.role&&!SG.vol.ti&&SG.vol.fiche==='volatilite','dans une tuile qui a sa bulle, seul le libellé est souligné (« Volatilité », sans rôle ni focus) : la tuile entière est la cible');
ok(SG.pq>=8&&SG.pqTip&&/142, 142, 147|142,142,147/.test(SG.pqGris)&&SG.cours,'le ⓘ d’une explication dans le titre qui porte la bulle ('+SG.pq+' titres, gris '+SG.pqGris+', « Le cours » compris)');
ok(SG.dansBouton===0,'aucun terme souligné ni élément focusable dans un bouton');
ok(SG.gap,'« gap » souligné dans la réponse des gaps (la question, un bouton, ne le porte pas)');
// La bulle au doigt : ouverte au toucher, encore là après 5,2 s ; un second toucher ouvre la fiche ; toucher ailleurs la ferme.
await p.evaluate(()=>{window.__fiches=[];window.__dicoAvant=window.dicoOuvrir;window.dicoOuvrir=function(id){window.__fiches.push(id)};
  const d=document.querySelector('#stm-nature .stm-rep .stm-def[data-fiche="retracement"]');d.scrollIntoView({block:'center'})});await pause(300);
const toucher=sel=>p.evaluate(sel=>{const e=document.querySelector(sel),r=e.getBoundingClientRect(),x=r.left+Math.min(8,r.width/2),y=r.top+r.height/2;
  e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:x,clientY:y}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch',clientX:x,clientY:y}));
  e.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}))},sel);
await toucher('#stm-nature .stm-rep .stm-def[data-fiche="retracement"]');await pause(5200);
const B1=await p.evaluate(()=>{const t=document.getElementById('stm-tt');return {on:t.classList.contains('on'),t:t.textContent,f:window.__fiches.length}});
ok(B1.on&&/De retracement/.test(B1.t)&&/Touche encore/.test(B1.t)&&B1.f===0,'au doigt, la bulle de « retracement » reste ouverte après 5,2 s (« Touche encore : sa fiche du dictionnaire »)');
await toucher('#stm-nature .stm-rep .stm-def[data-fiche="retracement"]');await pause(200);
const B2=await p.evaluate(()=>({f:window.__fiches.join(),on:document.getElementById('stm-tt').classList.contains('on')}));
ok(B2.f==='retracement'&&!B2.on,'un second toucher ouvre sa fiche du dictionnaire (retracement)');
await toucher('#stm-nature .stm-rep .stm-def[data-fiche="retracement"]');await pause(150);
await toucher('#stm-nature .stm-nat-b');await pause(150);
await toucher('#stm-nature .stm-pl-k');await pause(150);
ok(await p.evaluate(()=>!document.getElementById('stm-tt').classList.contains('on')),'toucher ailleurs la ferme');
await toucher('#stm-nature .stm-rep .stm-def[data-fiche="retracement"]');await pause(150);
await p.evaluate(()=>window.scrollBy(0,60));await pause(250);
ok(await p.evaluate(()=>!document.getElementById('stm-tt').classList.contains('on')),'défiler la ferme');
// Au clavier : le focus l'ouvre, Entrée ouvre la fiche (une tuile qui a sa fiche : la volatilité).
await p.evaluate(()=>{window.__fiches=[];document.querySelector('#stm-bilan .stm-kc[data-fiche="volatilite"]').scrollIntoView({block:'center'})});
await pause(250);await p.keyboard.press('Shift');await p.focus('#stm-bilan .stm-kc[data-fiche="volatilite"]');await pause(120);
const K1=await p.evaluate(()=>({on:document.getElementById('stm-tt').classList.contains('on'),t:document.getElementById('stm-tt').textContent}));
await p.keyboard.press('Enter');await pause(120);
const K2=await p.evaluate(()=>window.__fiches.join());
ok(K1.on&&/^Volatilité/.test(K1.t)&&/L’agitation du prix/.test(K1.t)&&/Entrée : sa fiche/.test(K1.t)&&K2==='volatilite','au clavier : le focus ouvre la bulle (la définition d’abord), Entrée ouvre la fiche (volatilite)');
await p.evaluate(()=>{window.dicoOuvrir=window.__dicoAvant});

// ═══ 9. La période ═══
await p.evaluate(()=>window.scrollTo(0,0));await pause(300);
if(mob){await p.click('#stm .stm-dk-per');await pause(250);
  const fp=await p.evaluate(()=>[...document.querySelectorAll('#stm-pop [data-stm-per]')].map(b=>(b.querySelector('b')||{}).textContent+(b.getAttribute('aria-selected')==='true'?'*':'')+(b.getAttribute('aria-disabled')==='true'?'!':'')).join('|'));
  ok(fp==='1 an|2 ans|5 ans|10 ans*|20 ans|30 ans!|Tout','la feuille des périodes : 1 an → Tout, 10 ans par défaut ; 30 ans éteint pour 27 ans d’historique : '+fp);
  await p.click('#stm-pop [data-stm-per="1"]');await pause(900);}
else{await p.click('#stm .stm-per [data-stm-per="1"]');await pause(900);}
const P1=await p.evaluate(()=>({per:STM.per,dom:+document.querySelector('#stm-bilan .stm-s-perf .stm-big').getAttribute('data-stm-n'),
  cases:document.querySelectorAll('#stm-mois button.stm-mc[data-r]').length,cle:JSON.parse(localStorage.getItem('jd-stm')).per,lib:(document.querySelector('#stm .stm-dk-per')||{}).textContent||''}));
ok(P1.per==='1'&&pres(P1.dom,A1.perf)&&P1.cases===12&&P1.cle==='1'&&(!mob||/1 an/.test(P1.lib)),'1 an : les 12 derniers mois (du '+A1.deb+'), '+(A1.perf*100).toFixed(1)+' %, douze cases, gardé');
if(mob){await p.click('#stm .stm-dk-per');await pause(250);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await pause(900);
  ok(await p.evaluate(()=>STM.per==='2'&&document.activeElement&&document.activeElement.classList.contains('stm-dk-per')),'au clavier, dans la feuille : ↓ puis Entrée passe à 2 ans (le focus revient au bouton)')}
else{await p.focus('#stm .stm-per [data-stm-per="1"]');await p.keyboard.press('ArrowRight');await pause(900);
  ok(await p.evaluate(()=>STM.per==='2'&&document.activeElement&&document.activeElement.getAttribute('data-stm-per')==='2'),'au clavier, → passe à 2 ans (le focus suit)')}

// ═══ 10. Un autre marché : l'or (sans gaps d'ouverture, 30 ans éteint) ; ses heures lues à l'ouverture de leur partie ═══
await p.evaluate(()=>stmBascule('heures',false,true));
await p.click('#stm .stm-tu[data-stm-k="gc"]');
await p.waitForFunction(()=>STM.k==='gc'&&!!document.querySelector('#stm #stm-bilan.stm-salle'),null,{timeout:15000});await pause(600);
const gc=await p.evaluate(()=>({mot:document.querySelector('#stm-bilan .stm-s-mot').textContent,n:document.querySelector('#stm-bilan .stm-s-n').textContent,
  t30:!stmPerOk('gc','30'),seg:(document.querySelector('#stm .stm-per [data-stm-per="30"]')||{getAttribute(){return 'true'}}).getAttribute('aria-disabled'),
  gaps:!!document.getElementById('stm-gaps')}));
ok(gc.mot==='GC'&&gc.n==='Or','l’or : « Or », son mot géant « GC »');
ok(gc.t30&&gc.seg==='true'&&!gc.gaps&&!(await somm()).some(x=>x.id==='gaps'),'26 ans d’historique : 30 ans éteint ; un future qui traite toute la nuit n’a pas de partie des gaps (ni au sommaire)');
await pause(600);
const hg0=vus.hh['GC=F']||0,hgVide=await p.evaluate(()=>{const c=document.querySelector('#stm-heures .stm-rp-c');return !!c&&!c.children.length});
await p.evaluate(()=>document.getElementById('stm-heures').scrollIntoView({block:'center'}));await pause(300);
await p.click('#stm-heures .stm-rp-b');
await p.waitForFunction(()=>document.querySelector('#stm-heures .stm-hr-c'),null,{timeout:15000}).catch(()=>{});await pause(300);
const hg=await p.evaluate(()=>({cols:document.querySelectorAll('#stm-heures .stm-hr-c').length,exp:document.querySelector('#stm-heures .stm-rp-b').getAttribute('aria-expanded')}));
ok(hg0===0&&hgVide&&(vus.hh['GC=F']||0)===1&&hg.cols>0&&hg.exp==='true','les heures de l’or : pas lues tant que leur partie est repliée, lues à son ouverture, qui les dessine ('+hg.cols+' heures)');
// la liste des marchés (le bouton de la barre)
await p.evaluate(()=>window.scrollTo(0,0));await pause(300);
await p.click('#stm [data-stm-act="marches"]');await pause(250);
const pop=await p.evaluate(()=>{const q=document.getElementById('stm-pop');return q?{role:q.getAttribute('role'),n:q.querySelectorAll('[role=option]').length,on:(q.querySelector('[aria-selected="true"]')||{}).getAttribute&&q.querySelector('[aria-selected="true"]').getAttribute('data-stm-k'),f:document.activeElement&&document.activeElement.getAttribute('data-stm-k')}:null});
ok(!!pop&&pop.role==='listbox'&&pop.n===10&&pop.on==='gc','« Changer de marché » : la liste maison des dix, rangés par groupe');
await p.keyboard.press('Escape');await pause(150);
ok(await p.evaluate(()=>!document.getElementById('stm-pop')&&document.activeElement&&document.activeElement.getAttribute('data-stm-act')==='marches'),'Échap ferme la liste et rend le focus au bouton');

// ═══ 11. Comparer les marchés : les dix, lus en y arrivant ; le tri ; neuf colonnes ; « Qui bouge avec qui » replié ═══
await aller('comparer');
await p.waitForFunction(()=>document.querySelectorAll('#stm-comparer table.stm-ct tbody tr').length===10,null,{timeout:30000}).catch(()=>{});await pause(500);
const cp=await p.evaluate(()=>{const w=document.querySelector('#stm-comparer .stm-ct-w'),tr=document.querySelector('#stm-comparer table.stm-ct tbody tr');
  return {rows:[...document.querySelectorAll('#stm-comparer table.stm-ct tbody tr')].map(t=>t.querySelector('[data-stm-k]').getAttribute('data-stm-k')),
  cols:[...document.querySelectorAll('#stm-comparer table.stm-ct thead th')].map(t=>t.textContent.replace(/[↓↑]/g,'').trim()).join(' · '),sw:w.scrollWidth,cw:w.clientWidth,
  tip:tr&&tr.hasAttribute('data-sm')?STM.tips[+tr.getAttribute('data-sm')]:'',
  cagr:STM_INSTR.map(I=>stmResumeDe(I.k)).filter(Boolean).sort((a,b)=>b.cagr-a.cagr).map(r=>r.I.k),
  co:{exp:(document.querySelector('#stm-comparer [data-stm-ouv="comparer-co"]')||{getAttribute(){}}).getAttribute('aria-expanded'),cases:document.querySelectorAll('#stm-comparer .stm-co-c').length,
    leg:(document.querySelector('#stm-comparer .stm-co-leg')||{}).textContent||'',lec:(document.querySelector('#stm-b-comparer-co>.stm-lec')||{}).textContent||'',fiche:!!document.querySelector('#stm-b-comparer-co .stm-pq-s[data-fiche="correlation"]')}}});
ok(cp.rows.length===10&&cp.rows.join()===cp.cagr.join(),'les dix marchés côte à côte, rangés par ce qu’ils ont fait par an : '+cp.rows.join(', '));
ok(cp.cols==='Marché · Sur la période · Par an · Volatilité · Plus forte baisse · Séances en hausse · Mouvement moyen · Directionnelles · Retracement','neuf colonnes : '+cp.cols);
if(!mob)ok(cp.sw<=cp.cw+1,'le tableau entier à '+W+' px, sans débordement ('+cp.sw+' / '+cp.cw+')');
else ok(cp.sw>cp.cw,'au téléphone, le tableau défile dans son cadre');
ok(/Meilleur mois/.test(cp.tip)&&/pire/.test(cp.tip),'le meilleur et le pire mois d’un marché : dans la bulle de sa ligne');
ok(cp.co.exp==='false'&&cp.co.cases===0&&/1 : ensemble · 0 : sans lien · −1 : à l’inverse/.test(cp.co.leg.replace(/\s+/g,' '))&&/bougent le plus|ne bouge vraiment ensemble/.test(cp.co.lec)&&cp.co.fiche,
  '« Qui bouge avec qui » replié, sa conclusion et sa légende en vue (« '+cp.co.lec+' »), sa fiche au ⓘ');
await p.click('#stm-comparer [data-stm-ouv="comparer-co"]');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('#stm-comparer .stm-co-c').length===100),'déplié : la matrice des dix marchés (100 cases)');
await p.click('#stm-comparer [data-stm-tri="vol"]');await pause(400);
const cp2=await p.evaluate(()=>({rows:[...document.querySelectorAll('#stm-comparer table.stm-ct tbody tr')].map(t=>t.querySelector('[data-stm-k]').getAttribute('data-stm-k')),
  att:STM_INSTR.map(I=>stmResumeDe(I.k)).filter(Boolean).sort((a,b)=>b.vol-a.vol).map(r=>r.I.k),s:(document.querySelector('#stm-comparer th[aria-sort]')||{}).getAttribute('aria-sort')}));
ok(cp2.rows.join()===cp2.att.join()&&cp2.s==='descending','un clic sur « Volatilité » range par volatilité (du plus agité au plus calme)');
await shot('comparer','#stm-comparer');

// ═══ 12. Une source muette : la page le dit, « Réessayer » ═══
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

// ═══ 13. Toutes les parties dépliées : les mots retirés absents, les bulles courtes, rien de natif, rien qui déborde ═══
await p.evaluate(()=>{['jours','ampl','gaps','heures','suites','records','comparer','mois-sem','nature-clv','nature-rend','nature-lend','nature-ser','nature-ans','comparer-co'].forEach(k=>STM.ouv[k]=1);stmRendre({garder:true})});
await p.waitForFunction(()=>document.querySelector('#stm-heures .stm-hr-c')&&document.querySelectorAll('#stm-comparer table.stm-ct tbody tr').length===10,null,{timeout:20000}).catch(()=>{});await pause(500);
await p.evaluate(()=>{document.querySelectorAll('#stm .stm-rv').forEach(s=>s.classList.add('vu','fini'));window.scrollTo(0,0)});await pause(300);
const V=await p.evaluate(()=>{const t=document.getElementById('stm').innerText.replace(/[  ]/g,' ');
  const d=document.createElement('div');const tips=(STM.tips||[]).map(x=>{d.innerHTML=x;return d.textContent.replace(/\s+/g,' ').trim()});
  return {t,ouvertes:document.querySelectorAll('#stm .stm-rp-b[aria-expanded="true"]').length,tipsMax:Math.max(...tips.map(x=>x.length)),longue:tips.find(x=>x.length>280)||''}});
const RETIRES=[[/échelle log/i,'échelle log'],[/Sous l’eau/,'Sous l’eau'],[/%\s*au plus\b/,'… % au plus'],[/Volatilité\s+[\d,]+\s*%\s*par an/,'Volatilité … par an'],[/amplitude/i,'amplitude'],
  [/Du plus haut historique/,'Du plus haut historique'],[/\bIncluses\b|\bEnglobantes\b|NR7/,'Incluses · Englobantes · NR7'],[/troisième vendredi/i,'troisième vendredi'],[/quatre sorcières/i,'quatre sorcières'],
  [/combl/i,'comblé'],[/bougie/i,'bougie'],[/médian/i,'médiane'],[/Sell in May/i,'Sell in May'],[/corrélation/i,'corrélation'],[/ta fenêtre/i,'ta fenêtre'],[/ta base/i,'ta base'],[/retours nets|\(Net\)/i,'retours nets (Net)']];
const vus2=RETIRES.filter(x=>x[0].test(V.t)).map(x=>x[1]);
ok(V.ouvertes===14&&!vus2.length,'toutes les parties dépliées ('+V.ouvertes+') : aucun des mots retirés en vue'+(vus2.length?' — '+vus2.join(', '):''));
ok(/directionnelle/.test(V.t)&&/retracement/.test(V.t)&&/Combien bouge une séance/.test(V.t)&&/Sous son plus haut/.test(V.t)&&/gap/.test(V.t)&&/refermé/.test(V.t)&&/Qui bouge avec qui/.test(V.t),'les mots de l’utilisateur restent (directionnelle, retracement) ; « Combien bouge une séance ? », « Sous son plus haut », « refermés », « Qui bouge avec qui »');
ok(V.tipsMax<=280,'aucune bulle de plus de 280 caractères (la plus longue : '+V.tipsMax+')'+(V.longue?' — '+V.longue.slice(0,80):''));
ok(await p.evaluate(()=>!document.querySelector('#view-stats [title],#view-stats select,#view-stats input,#view-stats textarea,#stm [title]')),'aucun title, rien de natif');
const deb=await p.evaluate(()=>[...document.querySelectorAll('#stm *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.stm-mk,.stm-nav-in,.stm-per,[data-stm-rail],.stm-ct-w,.stm-mg-w,.stm-co-w,.stm-jr,.stm-hr,.sts-hr,.stm-s-mot')}).map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+Math.round(e.getBoundingClientRect().right)).slice(0,8));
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
await p.evaluate(()=>{STM.ouv={};stmSauver();stmRendre({garder:true});window.scrollTo(0,0)});await pause(500);

// ═══ 14. Au téléphone : l'en-tête, la rangée collée qui s'efface en lisant ═══
if(mob){
  const T=await p.evaluate(()=>{const h=document.querySelector('#stm .stm-tete'),d=document.querySelector('#stm .stm-dk2'),vw=document.documentElement.clientWidth;
    const w=e=>e?Math.round(e.getBoundingClientRect().width):0,ib=h&&h.querySelector('.stm-ib');
    return {h1:!!(h&&h.querySelector('h1')),vue:w(h&&h.querySelector('.stm-vue')),ib:w(ib),ibt:ib?ib.textContent.trim():'',tete:w(h),dock:d?Math.round(d.getBoundingClientRect().height):0,
      btn:d?[...d.querySelectorAll('button')].map(b=>b.textContent.trim()).join(' | '):'',rails:document.querySelectorAll('#stm .stm-nav,#stm .stm-per').length}});
  ok(T.h1&&T.vue>=T.tete-6&&T.ib>=T.tete-6&&/NQ|RTY/.test(T.ibt)&&T.rails===0,'l’en-tête : le titre, « Mes trades · Le marché » et le marché sur toute la largeur ('+T.ibt+') ; aucun rail');
  ok(T.dock<=56&&/Bilan/.test(T.btn)&&/10 ans|2 ans/.test(T.btn),'une seule rangée collée ('+T.dock+' px) : '+T.btn);
  await p.evaluate(()=>window.scrollTo(0,300));await pause(400);await p.evaluate(()=>window.scrollTo(0,900));await pause(600);
  const c1=await p.evaluate(()=>{const d=document.querySelector('#stm .stm-dk2'),r=d.getBoundingClientRect();return {cache:d.classList.contains('stm-cache'),bas:Math.round(r.bottom),haut:Math.round(document.querySelector('.hud-bar,#hud,header')?0:0)}});
  await p.evaluate(()=>window.scrollTo(0,850));await pause(600);
  const c2=await p.evaluate(()=>document.querySelector('#stm .stm-dk2').classList.contains('stm-cache'));
  ok(c1.cache&&!c2,'elle s’efface quand on lit vers le bas, revient dès qu’on remonte de 50 px');
  await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');window.scrollTo(0,300)});await pause(300);await p.evaluate(()=>window.scrollTo(0,1200));await pause(500);
  ok(await p.evaluate(()=>{const c=document.querySelector('#stm .stm-dk2').classList.contains('stm-cache');document.documentElement.classList.remove('v2-calme');return !c}),'en mouvement réduit, elle reste en place');
  await p.evaluate(()=>window.scrollTo(0,1600));await pause(500);
  await p.evaluate(()=>window.scrollTo(0,2400));await pause(500);
  await aller('suites');
  const su=await sousBarre('suites');
  ok(!(await p.evaluate(()=>document.querySelector('#stm .stm-dk2').classList.contains('stm-cache')))&&su.top>=su.bas-2&&su.top<=su.bas+48,'le sommaire depuis la rangée effacée : elle revient, la partie se pose dessous ('+su.top+' / '+su.bas+')');
}

// ═══ 15. Le mouvement réduit : tout est là d'emblée ═══
const calme=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');window.stEntree=1;STM.vus={};stmRendre();await new Promise(r=>setTimeout(r,250));
  const an=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#stm')&&a.playState==='running'});
  const r={an:an.length,caches:[...document.querySelectorAll('#stm .stm-pl')].filter(e=>+getComputedStyle(e).opacity<1).length};
  document.documentElement.classList.remove('v2-calme');return r});
ok(calme.an===0&&calme.caches===0,'mouvement réduit : aucune animation ('+calme.an+'), toutes les parties là');

// ═══ 16. Retour à « Mes trades » ═══
await p.evaluate(()=>window.scrollTo(0,0));await pause(300);
await p.click('#stm [data-stm-vue="trades"]');await pause(1500);
ok(await p.evaluate(()=>document.getElementById('stm').hidden&&!document.getElementById('st2').hidden&&!!document.querySelector('#st2 .st2-nav [data-nav],#st2 [data-nav],#st2 .st2-dk-somm')&&JSON.parse(localStorage.getItem('jd-stm')).vue==='trades'),'« Mes trades » : la page de tes trades revient, le choix gardé');

// ═══ 17. En mode Swing : « Mes positions · Le marché » ═══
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
