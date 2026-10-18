// Le mode Swing (outils/swing/, 16 octobre 2026) : les deux modes et la bascule de la barre du haut (souris, clavier,
// la transition, mouvement réduit, la palette, Mon profil, le menu « Ma semaine »), le mode Scalping inchangé, le moteur
// sur des relevés réels (le daily, les week-ends sans les lundis de rollover, la saison, les échéances et le rollover, les
// annonces, le risque, le stress test, les règles des firmes, le feu de la semaine, l'onboarding), le cockpit bloc par
// bloc (la semaine en bougies, le plan et ta forme, les positions sur leur échelle, la feuille d'une position — ouvrir,
// modifier, déplacer le stop, clôturer, supprimer —, le stress test au curseur et au clavier, les 30 jours, le daily et
// son graphique, les week-ends, la saison, où swinguer, le journal), la Discipline en mode Swing (sa bibliothèque, ses
// règles hors de la checklist du Scalping, « Plan de la semaine posé ») ; rien de natif, aucun title, rien qui déborde,
// des cibles de 40 px au doigt, rien qui bouge en mouvement réduit.
//   node swing.mjs [1440 900]      (et 1280 800, 390 844, 360 740)
// Les fonctions Vercel sont simulées par de vrais relevés (sw-releve.json : vendredi 16 octobre 2026) ; l'heure est celle du
// vendredi 16 octobre 2026, 15:20 à Paris.
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,REL,swRoutes,SW_DONNEES} from './swdemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8495,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const nb=s=>String(s==null?'':s).replace(/[  ]/g,' ');
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async n=>p.screenshot({path:S+'shots/sw_'+n+'_'+W+'.png'});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
// La bascule de la barre du haut : le sélecteur segmenté (ou, au téléphone, le bouton rond qui passe à l'autre mode).
const etroit=W<=560;
const basculer=async vers=>{if(etroit){const v=await p.getAttribute('#jdm .jdm-rond','data-jdm');if(v!==vers)throw new Error('le bouton rond mène à '+v);await p.click('#jdm .jdm-rond')}else await p.click('#jdm .jdm-b[data-jdm="'+vers+'"]')};
const clic=async(sel,ms)=>{await p.click(sel);await pause(ms)};
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);

// ── Les données : quatre comptes de prop firm (deux Apex linkés), quatre positions ouvertes, quatre clôturées ──

await p.evaluate(SW_DONNEES);
await p.evaluate(()=>switchView('home'));await pause(900);

// ═══ 1. Le mode Scalping : la bascule dans la barre du haut, et rien d'autre ═══
const s0=await p.evaluate(()=>{const b=document.getElementById('jdm'),c=document.querySelector('#view-home>.container'),st=document.querySelector('.hud-bar .hud-status');
  const g=[...document.querySelectorAll('.sidebar .nav-group')].map(x=>x.textContent.trim());
  const R=e=>e.getBoundingClientRect(),vis=e=>e&&e.offsetParent!==null,ctrl=[...b.querySelectorAll('.jdm-seg,.jdm-rond')].filter(vis)[0];
  const gauche=Math.max(R(document.querySelector('.hud-brand')).right,vis(document.querySelector('.v2-crumb'))?R(document.querySelector('.v2-crumb')).right:0);
  return {barre:b.parentElement===st&&b.nextElementSibling===st.querySelector('.hud-act'),accueil:!c.contains(b)&&c.firstElementChild.classList.contains('home-hero'),
    ctrl:ctrl&&ctrl.className,place:ctrl?Math.round(R(ctrl).left-gauche):-1,dansBarre:ctrl&&R(ctrl).bottom<=R(document.querySelector('.hud-bar')).bottom+1,
    rond:vis(b.querySelector('.jdm-rond'))?[b.querySelector('.jdm-rond').offsetHeight,document.querySelector('.hud-act').offsetHeight]:null,
    radios:b?b.querySelectorAll('[role=radio]').length:0,coche:b&&b.querySelector('[aria-checked=true]').dataset.jdm,
    swing:document.documentElement.classList.contains('jd-swing'),hero:getComputedStyle(document.querySelector('#view-home .home-hero')).display!=='none',
    acc2:document.getElementById('acc2').children.length>0,sw:getComputedStyle(document.getElementById('sw')).display,mode:getUserData().mode,
    journee:g.includes('Ma journée'),semaine:g.includes('Ma semaine'),eq:document.querySelector('.sidebar .nav-item[data-view="equation"]').textContent.trim(),
    pos:!!document.querySelector('.sidebar .nav-item[data-view="positions"]'),onclick:document.querySelector('.sidebar .nav-item[data-view="equation"]').getAttribute('onclick')}});
ok(s0.barre&&s0.accueil&&s0.radios===2&&s0.coche==='scalping','la bascule dans la barre du haut, avant la recherche (l’accueil commence par son bandeau, comme avant) : deux modes, Scalping coché');
ok(s0.ctrl===(etroit?'jdm-rond':'jdm-seg')&&s0.place>=4&&s0.dansBarre&&(!etroit||s0.rond[0]===s0.rond[1]),
  (etroit?'au téléphone, un bouton rond de la taille de la recherche':'le sélecteur segmenté')+', sans toucher au logo ni au fil d’Ariane ('+s0.place+' px d’écart)');
ok(!s0.swing&&s0.hero&&s0.acc2&&s0.sw==='none'&&s0.mode===undefined,'le mode Scalping : l’accueil d’avant (bandeau, #acc2), le cockpit caché, rien d’écrit');
ok(s0.journee&&!s0.semaine&&/Équation du risque/.test(s0.eq)&&!s0.pos&&/ouvrirRituel/.test(s0.onclick),'le menu du Scalping : « Ma journée », « Équation du risque », pas de « Mes positions »');
await shot('01_scalping');

// ═══ 2. Le moteur sur les relevés réels ═══
await p.evaluate(rel=>{window.__REL=rel},REL);
// Les sources du cockpit (l'agenda, les résultats, la Fed) : le mode Scalping ne les a pas encore lues.
await p.evaluate(()=>Promise.all([swCharger('agenda'),swCharger('res'),swCharger('fed')]));
const mo=await p.evaluate(()=>{
  const R=window.__REL,J=swDaily(R.nq1a,true),Wt=swHebdo(R.nq5a,true,'2026-10-16'),Wb=swHebdo(R.nq5a,false,'2026-10-16'),Sa=swSaison(R.ndx10a,'2026-10-16');
  const dbl=swBougies([[Date.parse('2026-10-12T04:00:00Z'),10,12,9,11],[Date.parse('2026-10-16T20:55:00Z'),11,15,8,14]],'s');
  const T=swTrimestres('2026-01-01','2027-12-31'),q=c=>T.filter(t=>t.code===c)[0];
  const E=swEvenements('2026-10-16','2026-11-30',{cl:true,gc:true});
  const ev=(iso,t)=>E.filter(e=>e.iso===iso&&(!t||e.t===t));
  return {atr:J.atr,sma20:J.sma20,sma200:J.sma200,semO:J.sem.o,semPC:J.semP.c,anH:J.an.h,jp90:J.jours.p90,
    n:Wt.n,p90:Wt.p90,p97:Wt.p97,pire:Wt.pire,meil:Wt.meil,nb:Wb.n,p90b:Wb.p90,roll:Wb.gaps.some(g=>g.k==='2025-03-24'&&g.v>3),rollT:Wt.gaps.some(g=>g.k==='2025-03-24'),
    semPire:Wt.sem.pire,oct:Sa[9],dbl:dbl.length===1&&dbl[0].o===10&&dbl[0].h===15&&dbl[0].l===8&&dbl[0].c===14,
    z6:q('Z6'),m6:q('M6'),h7:q('H7'),cl:swEcheancesCL('2026-10-01','2026-12-01'),gc:swEcheancesGC('2026-10-01','2026-12-31'),fin:swFinMois('2026-10-05'),
    fed:ev('2026-10-28','fed').map(e=>e.lib+' '+e.h),nfp:ev('2026-11-06','emploi').map(e=>e.lib+' '+e.h),thx:ev('2026-11-26','ferie').length,demi:ev('2026-11-27','demi').length,
    opex:ev('2026-10-16','opex').length+ev('2026-11-20','opex').length,meta:ev('2026-10-21','res').map(e=>e.lib),mois:ev('2026-10-30','mois').length,
    sem:swSemaine('2026-10-16').n,lun:swLundi('2026-10-16'),sem1:swSemaine('2027-01-01')}});
ok(Math.abs(mo.atr-505.82)<.5&&Math.abs(mo.sma20-30781.15)<.5&&Math.abs(mo.sma200-27868.11)<.5,'le daily : ATR 14 j '+mo.atr.toFixed(1)+', moyennes 20 j '+mo.sma20.toFixed(0)+' et 200 j '+mo.sma200.toFixed(0));
ok(mo.semO===31145.5&&mo.semPC===31108.75&&mo.anH===31616.5&&Math.abs(mo.jp90-1.95)<.05,'la semaine (ouverture 31 145,5), la semaine d’avant (clôture 31 108,75), le plus haut sur un an, un jour sur dix > '+mo.jp90.toFixed(2)+' %');
ok(mo.dbl,'la bougie en cours qui double la précédente se fond dans sa semaine');
ok(mo.n===240&&Math.abs(mo.p90-.628)<.01&&Math.abs(mo.p97-1.17)<.02&&mo.pire.k==='2025-04-07'&&Math.abs(mo.pire.v+2.503)<.01&&mo.meil.k==='2025-04-14',
  'les week-ends : 240 gaps, un sur dix > '+mo.p90.toFixed(3)+' %, le pire −2,50 % le 7 avril 2025, le plus fort le 14 avril 2025');
ok(mo.roll&&!mo.rollT&&mo.nb>mo.n&&mo.p90b>mo.p90,'les lundis de rollover écartés (le faux gap de +3 % du 24 mars 2025), sinon la distribution est faussée ('+mo.p90b.toFixed(2)+' % contre '+mo.p90.toFixed(2)+' %)');
ok(mo.semPire.k==='2025-03-31'&&mo.semPire.v<-9.5,'la pire semaine : '+mo.semPire.v.toFixed(1)+' % (semaine du 31 mars 2025)');
ok(mo.oct.n===9&&mo.oct.hausse===5&&Math.abs(mo.oct.med-3.96)<.05,'la saison : octobre en hausse 5 années sur 9, médiane '+mo.oct.med.toFixed(2)+' % (le mois en cours n’est pas compté)');
ok(mo.z6.roll==='2026-12-10'&&mo.z6.ex==='2026-12-18'&&mo.z6.suiv==='H7'&&mo.m6.ex==='2026-06-18'&&mo.h7.roll==='2027-03-11'&&mo.h7.ex==='2027-03-19',
  'le rollover des indices : Z6 → H7 le 10 décembre (échéance le 18), M6 la veille de Juneteenth (18 juin), H7 le 11 mars 2027');
ok(JSON.stringify(mo.cl.map(x=>x.code+' '+x.iso))==='["CLX6 2026-10-20","CLZ6 2026-11-20"]'&&mo.gc.map(x=>x.code+' '+x.iso).join()==='GCZ6 2026-11-30','le pétrole (fin de CLX6 le 20 oct., CLZ6 le 20 nov.) et l’or (premier avis de GCZ6 le 30 nov.)');
ok(mo.fed.join()==='Décision de la Fed 19:00'&&mo.nfp.join()==='NFP 14:30'&&mo.thx===1&&mo.demi===1&&mo.opex===2&&mo.meta.includes('META')&&mo.mois===1&&mo.fin==='2026-10-30',
  'les annonces : la Fed le 28 oct. à 19:00 (la semaine du décalage d’heure), le NFP à 14:30, Thanksgiving fermé, la demi-séance, les OPEX, META, la fin de mois');
ok(mo.sem===42&&mo.lun==='2026-10-12'&&mo.sem1.n===53&&mo.sem1.y===2026,'la semaine 42 (lundi 12 octobre), le 1er janvier 2027 en semaine 53 de 2026');

const ri=await p.evaluate(()=>{
  const L={sym:'MNQ',sens:'long',qty:2,entree:100,stop:90,stop0:90,cibles:[130]},Sh={sym:'MES',sens:'short',qty:1,entree:100,stop:104,stop0:104};
  const mod=['Swing'],both=['Scalping','Swing'],dt=['Day trading'];
  // Le stress test : le cours de MNQ et de MES posés à 100.
  const c0=swCoursCt;swCoursCt=k=>({p:100,est:false});
  const g=swScenario([L],-15,'gap')[0],c=swScenario([L],-15,'continu')[0],u=swScenario([L],40,'continu')[0],s=swScenario([Sh],-3,'gap')[0];
  swCoursCt=c0;
  return {r1:swRisque1(L),pl:swPL1(L,110),R:swRmult(L,115),rs:swRisque1(Sh),plS:swPL1(Sh,98),
    g:[g.sortie,g.motif,g.pl1],c:[c.sortie,c.motif,c.pl1],u:[u.sortie,u.motif],s:[s.pl1],
    m1:JSON.stringify(jdModesDeStyles(mod)),m2:JSON.stringify(jdModesDeStyles(both)),m3:JSON.stringify(jdModesDeStyles(dt)),m4:JSON.stringify(jdModesDeStyles([])),
    f0:swFeu([{niv:2},{niv:2},{niv:2},{niv:2},{niv:2}],null),f1:swFeu([{niv:2},{niv:2},{niv:2},{niv:2},{niv:2}],1),f2:swFeu([{niv:2},{niv:2},{niv:2},{niv:2},{niv:2}],0),
    f3:swFeu([{niv:0},{niv:0},{niv:2},{niv:2},{niv:2}],2),f4:swFeu([{niv:1},{niv:1},{niv:1},{niv:1},{niv:0}],2),f5:swFeu([{niv:2},{niv:2},{niv:2},{niv:1},{niv:null,indic:true}],2)}});
ok(ri.r1===40&&ri.pl===40&&ri.R===1.5&&ri.rs===20&&ri.plS===10,'le risque au stop (2 MNQ, 10 pts : $40), le latent, le R (+1,5 R), un short');
ok(ri.g[0]===85&&ri.g[1]==='saute'&&ri.g[2]===-60&&ri.c[0]===90&&ri.c[1]==='stop'&&ri.c[2]===-40,'le stress test : en gap le stop est sauté (sortie à 85 : −$60), en continu il tient (−$40)');
ok(ri.u[0]===130&&ri.u[1]==='cible'&&ri.s[0]===15,'en continu la dernière cible est prise ; un short gagne à la baisse');
ok(ri.m1==='{"mode":"swing","modes":["swing"]}'&&ri.m2==='{"mode":"scalping","modes":["scalping","swing"]}'&&ri.m3==='{"mode":"scalping","modes":["scalping"]}'&&ri.m4==='{"mode":"scalping","modes":["scalping"]}',
  'l’onboarding : Swing seul → Swing ; Swing et Scalping → les deux, le Scalping d’abord ; Day trading ou rien → Scalping');
ok(ri.f0.feu===null&&ri.f1.feu==='ambre'&&ri.f1.parForme&&ri.f2.feu==='rouge'&&ri.f3.feu==='rouge'&&ri.f4.feu==='ambre'&&ri.f5.feu==='vert',
  'le feu : il attend ta forme ; pas au top = prudence au mieux ; pas en état = stop ; deux voyants rouges = stop ; une indication ne compte pas');

// ═══ 3. Basculer en Swing : la transition, le cockpit, le menu ═══
await basculer('swing');await pause(320);
const tr=await p.evaluate(()=>{const z=document.getElementById('jdm-zoom');return {on:!!z&&z.classList.contains('on'),m:z&&z.querySelector('.jdm-z-m .vers').textContent,t:z?z.querySelectorAll('.jdm-z-t').length:0}});
ok(tr.on&&tr.m==='Swing'&&tr.t===11,'la transition « le temps change d’échelle » : la règle du temps, de la seconde au mois, vers « Swing »');
await shot('02_transition');
await p.waitForFunction(()=>!document.getElementById('jdm-zoom').classList.contains('on'),null,{timeout:8000}).catch(()=>{});await pause(300);
const s1=await p.evaluate(()=>{const g=[...document.querySelectorAll('.sidebar .nav-group')].map(x=>x.textContent.trim());const eq=document.querySelector('.sidebar .nav-item[data-view="equation"]');
  return {swing:document.documentElement.classList.contains('jd-swing'),mode:getUserData().mode,modes:getUserData().modes,hero:getComputedStyle(document.querySelector('#view-home .home-hero')).display,
    acc:getComputedStyle(document.getElementById('acc2')).display,sw:getComputedStyle(document.getElementById('sw')).display,blocs:[...document.querySelectorAll('#sw .sw-b')].map(b=>b.id+':'+(b.innerHTML.length>200)),
    casse:[...document.querySelectorAll('#sw .sw-b')].filter(b=>/n’a pas pu se dessiner/.test(b.textContent)).length,zoom:document.getElementById('jdm-zoom').classList.contains('on'),
    semaine:g.includes('Ma semaine'),eq:eq.textContent.trim(),pos:(document.querySelector('.sidebar .nav-item[data-view="positions"]')||{}).textContent,coche:document.querySelector('#jdm [aria-checked=true]').dataset.jdm,
    focus:document.activeElement&&(document.activeElement.classList.contains('jdm-rond')?'rond>'+document.activeElement.dataset.jdm:document.activeElement.dataset.jdm),
    rond:(document.querySelector('#jdm .jdm-rond')||{}).getAttribute('aria-label')}});
ok(s1.swing&&s1.mode==='swing'&&JSON.stringify(s1.modes)==='["scalping","swing"]'&&s1.coche==='swing'&&s1.focus===(etroit?'rond>scalping':'swing')&&s1.rond==='Mode Swing. Passer en mode Scalping','en Swing : le mode écrit (et les deux modes connus), la bascule cochée, le focus gardé');
ok(s1.hero==='none'&&s1.acc==='none'&&s1.sw==='block'&&!s1.zoom,'le cockpit à la place du bandeau et de #acc2 ; la transition rangée');
ok(s1.blocs.length===10&&s1.blocs.every(x=>/:true$/.test(x))&&!s1.casse,'les dix blocs dessinés : '+s1.blocs.map(x=>x.split(':')[0].replace('sw-','')).join(', '));
ok(s1.semaine&&s1.eq==='Plan de la semaine'&&/Mes positions/.test(s1.pos||''),'le menu du Swing : « Ma semaine », « Plan de la semaine », « Mes positions »');
await p.evaluate(()=>window.scrollTo(0,0));await pause(300);await shot('03_cockpit');

// La semaine en bougies.
const se=await p.evaluate(()=>{const J=[...document.querySelectorAll('#sw .sw-sem .sw-j')];
  return {n:J.length,auj:J.findIndex(x=>x.classList.contains('auj')),bougies:document.querySelectorAll('#sw .sw-sem .cor').length,porte:!!document.querySelector('#sw .sw-porte [data-cd]'),
    cd:(document.querySelector('#sw .sw-porte [data-cd]')||{}).textContent,cpi:[...J[2].querySelectorAll('.sw-ev b')].map(x=>x.textContent).join(),
    var:J[4].querySelector('.sw-j-v').textContent,lat:document.querySelector('#sw .sw-s-n').textContent,attendu:(()=>{let t=0;swOuvertes().forEach(p=>{const c=swCours(p);if(c)t+=swPL1(p,c.p)*swNbC(p)});return swUsd(t,true)})()}});
ok(se.n===6&&se.auj===4&&se.bougies===5&&se.porte&&/7 h 40/.test(nb(se.cd)),'la semaine en bougies : lundi → vendredi (aujourd’hui), la porte du week-end « Fermeture dans '+nb(se.cd)+' »');
ok(/CPI/.test(se.cpi)&&nb(se.var)==='−2,5 %','mercredi : le CPI ; vendredi : −2,5 %');
ok(nb(se.lat)===nb(se.attendu)&&se.lat.trim().startsWith('+'),'le latent de la semaine : '+nb(se.lat)+' (la somme des positions)');

// ═══ 4. Ton plan de la semaine : les voyants, ta forme, poser ═══
const pl=await p.evaluate(()=>({vos:[...document.querySelectorAll('#sw-plan .sw-vo')].map(v=>v.className.match(/e-\w+/)[0]+':'+v.querySelector('.sw-vo-n').textContent.replace(/ indication$/,'')),
  q:!!document.querySelector('#sw-plan .sw-forme:not(.dite)'),feu:document.querySelector('#sw-plan .sw-feu-t b').textContent,pose:document.querySelector('#sw-plan [data-sw="plan-poser"]').disabled,
  tips:[...document.querySelectorAll('#sw-plan .sw-vo')].every(v=>v.dataset.tip&&v.dataset.tip.length>30)}));
ok(pl.vos.length===6&&pl.tips,'six voyants, chacun son pourquoi dans sa bulle : '+pl.vos.join(' · '));
ok(pl.q&&pl.feu==='Ta forme d’abord'&&pl.pose,'le feu attend ta forme ; « Poser mon plan » éteint');
const vol=await p.evaluate(()=>{const v=document.querySelector('#sw-plan .sw-vo[data-f="vo-vol"]');return v.querySelector('.sw-vo-m').textContent+' '+v.querySelector('.sw-vo-d').textContent});
ok(/Agitée/.test(vol)&&/VXN 22,9/.test(vol),'la volatilité : '+vol);
const reg=await p.evaluate(()=>document.querySelector('#sw-plan .sw-vo[data-f="vo-regles"] .sw-vo-m').textContent);
ok(reg==='Hors règle','les règles des firmes : « '+reg+' » (des positions gardées la nuit chez Apex, Topstep, TPT)');
await clic('#sw-plan .sw-fo[data-n="1"]',300);
const pl2=await p.evaluate(()=>({forme:getUserData().swing.plans['2026-S42'].forme,feu:document.querySelector('#sw-plan .sw-feu-t b').textContent,on:document.querySelector('#sw-plan .sw-fo.on').dataset.n,
  focus:document.activeElement&&document.activeElement.dataset.f,hero:document.querySelector('#sw-salle .sw-s-feu-t b').textContent}));
ok(pl2.forme===1&&pl2.on==='1'&&['Prudence','Stop'].includes(pl2.feu)&&pl2.hero===pl2.feu&&pl2.focus==='forme-1','ta forme « Pas au top » : écrite pour la semaine, le feu « '+pl2.feu+' » (le même dans la semaine), le focus gardé');
await p.focus('#sw-plan .sw-fo[data-n="1"]');await p.keyboard.press('ArrowLeft');await pause(260);
ok(await p.evaluate(()=>getUserData().swing.plans['2026-S42'].forme===2&&document.activeElement.dataset.f==='forme-2'),'au clavier : ← choisit « En forme »');
await clic('#sw-plan [data-sw="plan-poser"]',400);
const po=await p.evaluate(()=>{const k=todayISO(),d=getUserData().risk.days[k]||{};const P=getUserData().swing.plans['2026-S42'];
  return {posee:P.posee,feu:P.feu,lect:Object.keys(P.lect||{}).length,coche:!!(d.checks||{})['rule:r-pl'],alerte:!!document.querySelector('.jda-ov'),etat:(document.querySelector('#sw-plan .sw-pose')||{}).textContent}});
ok(po.posee==='15:20'&&po.feu&&po.lect===6&&po.coche&&/Posé/.test(po.etat||''),'« Poser mon plan » : le feu et ses voyants gardés, « Plan de la semaine posé » coché dans la Discipline');
if(po.alerte){await p.click('.jda-ok');await pause(250)}

// ═══ 5. Tes positions ═══
const ps=await p.evaluate(()=>{const C=[...document.querySelectorAll('#sw-pos .sw-p')];const c1=C[0],c4=C.find(x=>/NVDA/.test(x.querySelector('.sw-p-ic').textContent));
  return {n:C.length,ech:C.every(c=>c.querySelector('.sw-ld-p')&&c.querySelector('.sw-ld-m.ent')),stop:!!c1.querySelector('.sw-ld-m.stop'),
    hors:[...C[1].querySelectorAll('.sw-al.t-ora b')].map(x=>x.textContent).filter(x=>/Hors règle/.test(x)),apex:[...c1.querySelectorAll('.sw-al.t-ora b')].map(x=>x.textContent).filter(x=>/Hors règle/.test(x)),
    fed:[...c1.querySelectorAll('.sw-al b')].some(x=>/Décision de la Fed · mer\. 28 oct\. 19:00/.test(x.textContent)),
    nvda:c4&&c4.querySelector('.sw-p-t span').textContent,hc:c4&&c4.querySelector('.sw-cpt.hors')&&c4.querySelector('.sw-cpt.hors').textContent,
    risque:c1.querySelector('.sw-p-ks .sw-k:nth-child(3)').textContent}});
ok(ps.n===4&&ps.ech&&ps.stop,'quatre positions ouvertes, chacune sur son échelle de prix (stop, entrée, cours)');
ok(ps.apex.length===1&&/Hors règle · Apex Trader Funding \(2 comptes\)/.test(ps.apex[0])&&ps.hors.some(x=>/Topstep/.test(x)),'la règle de la firme : une pastille par firme (« '+ps.apex[0]+' »)');
ok(ps.fed,'ce qui attend la position : la décision de la Fed mer. 28 oct. 19:00');
ok(/50 unités/.test(ps.nvda)&&/Hors compte Minotor/.test(ps.hc),'un autre actif (NVDA) : des unités, hors compte Minotor');
ok(/\$1,880/.test(nb(ps.risque))&&/38 % du DD/.test(nb(ps.risque)),'le risque au stop : '+nb(ps.risque).replace(/\s+/g,' '));
await shot('04_positions');

// La feuille « Ouvrir une position ».
await p.evaluate(()=>window.scrollTo(0,0));
await clic('#sw-salle [data-sw="pos-ouvrir"]',450);
const f0=await p.evaluate(()=>({on:document.getElementById('sw-f').classList.contains('on'),role:document.querySelector('#sw-f .sw-f-box').getAttribute('role'),inst:document.querySelector('#sw-f .swf-ti.on b').textContent,
  focus:document.activeElement&&document.querySelector('#sw-f').contains(document.activeElement)}));
ok(f0.on&&f0.role==='dialog'&&f0.inst==='MNQ'&&f0.focus,'la feuille s’ouvre (dialogue), le micro de ta stratégie choisi (MNQ), le focus dedans');
await clic('#sw-f [data-swf="ok"]',200);
ok(await p.evaluate(()=>/prix d’entrée manque/.test(document.getElementById('swf-msg').textContent)),'sans entrée : « Le prix d’entrée manque. »');
await p.fill('#swf-entree','29400');await p.fill('#swf-stop','29600');await clic('#sw-f [data-swf="ok"]',200);
ok(await p.evaluate(()=>/stop se place au-dessous/.test(document.getElementById('swf-msg').textContent)),'un stop du mauvais côté est refusé');
await p.fill('#swf-stop','29050');await p.fill('#swf-c1','30200');
await clic('#sw-f [data-swf="cpt"][data-v="APX-1-C"]',250);
const aide=await p.evaluate(()=>({s:document.getElementById('swf-aide-stop').textContent,r:document.getElementById('swf-aide-r').textContent,t:document.getElementById('swf-taille').textContent}));
// La position clôturée le 24 sept. (+$3,957.96) compte dans le solde d’Apex 50K #1 (outils/swing/sw-comptes.js) : le seuil EOD
// est plafonné au départ, il reste $4,787.96 de drawdown — $700, c’est 15 %.
ok(/350 pts/.test(nb(aide.s))&&/\$700/.test(aide.s)&&/15 %/.test(nb(aide.s))&&/\+2,3 R/.test(aide.r),'à mesure : 350 pts, $700 par compte, 15 % du drawdown d’Apex 50K #1, C1 +2,3 R ('+nb(aide.s).replace(/\s+/g,' ')+')');
ok(/Ton plan de la semaine/.test(aide.t),'la taille que permet ton plan de la semaine : '+nb(aide.t).slice(0,110));
await shot('05_feuille');
await p.keyboard.press(process.platform==='darwin'?'Meta+Enter':'Control+Enter');await pause(400);
const nv=await p.evaluate(()=>{const P=getUserData().swing.positions,x=P[P.length-1];return {n:swOuvertes().length,x,ferme:document.getElementById('sw-f').classList.contains('on'),cartes:document.querySelectorAll('#sw-pos .sw-p').length}});
ok(nv.n===5&&!nv.ferme&&nv.cartes===5&&nv.x.sym==='MNQ'&&nv.x.entree===29400&&nv.x.stop===29050&&nv.x.stop0===29050&&nv.x.cibles.join()==='30200'&&nv.x.comptes.join()==='APX-1-C'&&nv.x.date==='2026-10-16',
  '⌘ / Ctrl + Entrée l’ouvre : écrite (entrée, stop de départ, cible, compte, date du jour), une carte de plus');
// Échap avec des changements : la confirmation.
await clic('#sw-salle [data-sw="pos-ouvrir"]',400);await p.fill('#swf-entree','1');await p.keyboard.press('Escape');await pause(300);
const conf=await p.evaluate(()=>!!document.querySelector('.jda-ov'));
if(conf){await p.click('.jda-ok');await pause(350)}
ok(conf&&await p.evaluate(()=>!document.getElementById('sw-f').classList.contains('on')),'Échap avec des changements : « Abandonner les changements ? », puis la feuille se ferme');

// Le menu ⋯, déplacer le stop, clôturer, supprimer.
const nid=await p.evaluate(()=>{const P=getUserData().swing.positions;return P[P.length-1].id});
await p.evaluate(id=>document.querySelector('#sw-p-'+id).scrollIntoView({block:'center'}),nid);await pause(200);
await clic('#sw-p-'+nid+' [data-sw="pos-menu"]',250);
const mn=await p.evaluate(()=>({on:document.getElementById('sw-menu').classList.contains('on'),it:[...document.querySelectorAll('#sw-menu [role=menuitem]')].map(x=>x.textContent),f:document.activeElement.getAttribute('data-sm')}));
ok(mn.on&&mn.it.join('|')==='Modifier|Déplacer le stop|Clôturer|Supprimer'&&mn.f==='mod','le menu ⋯ : Modifier, Déplacer le stop, Clôturer, Supprimer (le focus sur la première)');
await p.keyboard.press('ArrowDown');await p.keyboard.press('Escape');await pause(200);
ok(await p.evaluate(id=>!document.getElementById('sw-menu').classList.contains('on')&&document.activeElement===document.querySelector('#sw-p-'+id+' [data-sw="pos-menu"]'),nid),'Échap ferme le menu et rend le focus au bouton');
await clic('#sw-p-'+nid+' [data-sw="pos-stop"]',400);
await clic('#sw-f [data-swf="bkeven"]',200);
ok(await p.evaluate(()=>/plus de risque/.test(document.getElementById('swf-aide-stop').textContent)),'« Au point mort » : plus de risque au stop');
await clic('#sw-f [data-swf="ok"]',350);
const st=await p.evaluate(id=>{const x=getUserData().swing.positions.find(q=>q.id===id);return {stop:x.stop,stop0:x.stop0,h:x.stops.length}},nid);
ok(st.stop===29400&&st.stop0===29050&&st.h===2,'le stop déplacé au point mort (le stop de départ garde le R), l’historique du stop');
await clic('#sw-p-'+nid+' [data-sw="pos-fermer"]',400);
const pr=await p.evaluate(()=>document.getElementById('swf-prix').value);
await p.fill('#swf-prix','29600');await clic('#sw-f [data-swf="motif"][data-v="cible"]',200);
const res=await p.evaluate(()=>document.getElementById('swf-res').textContent);
ok(/\+\$400/.test(nb(res))&&/\+0,6 R/.test(nb(res)),'clôturer : le prix au cours ('+pr+'), le résultat à mesure ('+nb(res).replace(/\s+/g,' ')+')');
await clic('#sw-f [data-swf="ok"]',400);
const cl=await p.evaluate(id=>{const x=getUserData().swing.positions.find(q=>q.id===id);return {f:x.ferme,ouv:swOuvertes().length,jr:document.querySelectorAll('#sw-jr .sw-jl li').length}},nid);
ok(cl.f&&cl.f.prix===29600&&cl.f.motif==='cible'&&cl.f.date==='2026-10-16'&&cl.ouv===4&&cl.jr===5,'la position clôturée rejoint ton journal (cinq lignes)');
await p.evaluate(()=>document.getElementById('sw-jr').scrollIntoView({block:'center'}));await pause(200);
await clic('#sw-jr [data-sw="jr-menu"][data-id="'+nid+'"]',250);
ok(await p.evaluate(()=>[...document.querySelectorAll('#sw-menu [role=menuitem]')].map(x=>x.textContent).join('|')==='Rouvrir la position|Supprimer'),'le menu d’une position clôturée : Rouvrir, Supprimer');
await clic('#sw-menu [data-sm="suppr"]',350);
const sup=await p.evaluate(()=>!!document.querySelector('.jda-ov.danger,.jda-ov'));
if(sup){await p.click('.jda-ok');await pause(400)}
ok(sup&&await p.evaluate(id=>!getUserData().swing.positions.some(q=>q.id===id),nid),'supprimer : la confirmation, puis la position quitte le carnet');

// ═══ 6. Le stress test ═══
await p.evaluate(()=>document.getElementById('sw-stress').scrollIntoView({block:'start'}));await pause(300);
const sc=await p.evaluate(()=>({v:+document.querySelector('#sw-stress .sw-sl').getAttribute('aria-valuenow'),txt:document.querySelector('#sw-stress .sw-sl').getAttribute('aria-valuetext'),
  pres:[...document.querySelectorAll('#sw-stress .sw-pr b')].map(x=>x.textContent),tot:document.querySelector('#sw-stress .sw-st-tot b').textContent,
  cpt:document.querySelectorAll('#sw-stress .sw-sc-c').length,mode:document.querySelector('#sw-stress .sw-seg .on').textContent}));
ok(Math.abs(sc.v+0.63)<.01&&sc.mode==='Gap'&&sc.pres.length===7&&sc.cpt===5,'le curseur part d’un week-end sur dix contre tes positions ('+nb(sc.txt)+', en gap), sept repères, cinq lignes de comptes');
await clic('#sw-stress [data-f="pr-sem-pire"]',300);
const sc2=await p.evaluate(()=>({v:+document.querySelector('#sw-stress .sw-sl').getAttribute('aria-valuenow'),crame:[...document.querySelectorAll('#sw-stress .sw-sc-c.crame .sw-sc-n b')].map(x=>x.textContent),tag:document.querySelectorAll('#sw-stress .sw-tag.neg').length}));
ok(sc2.v===-9.86&&sc2.crame.length>=2&&sc2.tag===sc2.crame.length,'la pire semaine (−9,9 %) : « Cramé » sur '+sc2.crame.join(', '));
await p.focus('#sw-stress .sw-sl');await p.keyboard.press('Home');await pause(150);await p.keyboard.press('PageUp');await pause(150);await p.keyboard.press('ArrowRight');await pause(200);
ok(await p.evaluate(()=>+document.querySelector('#sw-stress .sw-sl').getAttribute('aria-valuenow')===-8.9&&document.activeElement.classList.contains('sw-sl')),'au clavier : Début (−10 %), Page ↑ (+1), → (+0,1) : −8,9 %, le focus gardé');
await clic('#sw-stress [data-f="pr-0"]',200);
const zero=await p.evaluate(()=>document.querySelector('#sw-stress .sw-st-tot b').textContent);
await p.evaluate(()=>{SW.ui.sc=-1.3;swBloc('sw-stress')});
const gap=await p.evaluate(()=>document.querySelector('#sw-stress .sw-st-tot b').textContent);
await clic('#sw-stress [data-f="sc-continu"]',250);
const cont=await p.evaluate(()=>document.querySelector('#sw-stress .sw-st-tot b').textContent);
const nbr=s=>+nb(s).replace(/[^\d−-]/g,'').replace('−','-');
ok(nbr(zero)>0&&nbr(cont)>nbr(gap),'aucun mouvement : le latent ('+nb(zero)+') ; à −1,3 %, le gap coûte plus que le continu ('+nb(gap)+' contre '+nb(cont)+')');
const pt=await p.evaluate(async()=>{document.querySelector('#sw-stress .sw-sl').scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,120));const s=document.querySelector('#sw-stress .sw-sl-t').getBoundingClientRect();return {x:s.left+s.width*.25,y:s.top+s.height/2}});
await p.mouse.click(pt.x,pt.y);await pause(250);
ok(await p.evaluate(()=>Math.abs(+document.querySelector('#sw-stress .sw-sl').getAttribute('aria-valuenow')+5)<.3),'à la souris : un clic au quart de la piste = −5 %');
await shot('06_stress');

// ═══ 7. Les 30 jours, le daily, les week-ends, la saison ═══
await p.evaluate(()=>document.getElementById('sw-cal').scrollIntoView({block:'start'}));await pause(250);
const ca=await p.evaluate(()=>{const C=[...document.querySelectorAll('#sw-cal .sw-cd')];
  const t=iso=>(C.find(c=>c.dataset.f==='cd-'+iso)||{}).textContent||'';
  return {n:C.length,auj:(C.find(c=>c.classList.contains('auj'))||{}).dataset.f,fed:t('2026-10-28'),nfp:t('2026-11-06'),cpi:t('2026-11-10'),fin:t('2026-10-30'),meta:t('2026-10-21'),
    passe:C.filter(c=>c.classList.contains('passe')).length,tips:C.every(c=>c.dataset.tip)}});
ok(ca.n===25&&ca.auj==='cd-2026-10-16'&&ca.passe===4&&ca.tips,'les 30 jours : cinq semaines de bourse, du lundi 12 octobre, aujourd’hui éclairé, une bulle par jour');
ok(/Décision de la Fed/.test(ca.fed)&&/19:00/.test(ca.fed)&&/NFP/.test(ca.nfp)&&/14:30/.test(ca.nfp)&&/CPI/.test(ca.cpi)&&/Fin de mois/.test(ca.fin)&&/META/.test(ca.meta),
  'ce que tes positions traverseront : META le 21, la Fed le 28 à 19:00, la fin de mois, le NFP le 6 nov. à 14:30, le CPI le 10');
await p.focus('#sw-cal .sw-cd.auj');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowDown');await pause(150);
ok(await p.evaluate(()=>document.activeElement.dataset.f==='cd-2026-10-26'),'au clavier : → puis ↓ d’un jour à l’autre');
// La souris loin du graphique : sinon sa légende suit la bougie survolée.
await p.mouse.move(2,H-2);
await p.evaluate(()=>document.getElementById('sw-mk').scrollIntoView({block:'start'}));await pause(400);
await p.waitForFunction(()=>document.querySelector('#sw-mk-c canvas,#sw-mk-c svg')&&/\d/.test(document.getElementById('sw-mk-leg').textContent),null,{timeout:10000}).catch(()=>{});
const mk=await p.evaluate(()=>({c:!!document.querySelector('#sw-mk-c canvas,#sw-mk-c svg'),f:document.querySelectorAll('#sw-mk .sw-fa').length,leg:document.getElementById('sw-mk-leg').textContent,
  sel:document.querySelector('#sw-mk .sw-seg .on').textContent}));
ok(mk.c&&mk.f===7&&/ven\. 16 oct\./.test(mk.leg)&&mk.sel==='NQ','le daily : le graphique, sa légende (ven. 16 oct.), sept faits');
await shot('07_daily');
await clic('#sw-mk [data-mk="ES"]',900);
const es=await p.evaluate(()=>({sel:document.querySelector('#sw-mk .sw-seg .on').textContent,h:document.querySelector('#sw-mk .sw-h-p').textContent,mk:SW.ui.mk,
  we:document.querySelector('#sw-we .sw-h-p').textContent,sais:document.querySelector('#sw-sais .sw-h-p').textContent,f:document.activeElement&&document.activeElement.dataset.f}));
ok(es.sel==='ES'&&/S&P 500/.test(es.h)&&es.mk==='ES'&&/du ES/.test(es.we)&&/S&P 500/.test(es.sais)&&es.f==='mk-ES','choisir l’ES : le daily, les week-ends et la saison suivent ; le focus gardé');
await clic('#sw-mk [data-mk="NQ"]',600);
const we=await p.evaluate(()=>({b:document.querySelectorAll('#sw-we .sw-hi-b i').length,s:[...document.querySelectorAll('#sw-we .sw-hi-s b')].map(x=>x.textContent),k:[...document.querySelectorAll('#sw-we .sw-k b')].map(x=>x.textContent),
  sa:document.querySelectorAll('#sw-sais .sw-sa-c').length,oct:(document.querySelector('#sw-sais .sw-sa-c.auj .sw-sa-m')||{}).textContent,ph:document.querySelector('#sw-sais .sw-sa-p').textContent}));
ok(we.b===20&&we.s.includes('MNQ')&&nb(we.k.join('|'))==='< 0,12 %|> 0,63 %|−2,50 %|+2,22 %','les week-ends : vingt colonnes, ton stop MNQ posé dessus, la moitié < 0,12 %, un sur dix > 0,63 %');
ok(we.sa===12&&we.oct==='oct'&&/Octobre : en hausse 5 années sur 9/.test(nb(we.ph)),'la saison : douze mois, octobre éclairé, « '+nb(we.ph).slice(0,60)+'… »');

// ═══ 8. Où swinguer ═══
await p.evaluate(()=>document.getElementById('sw-regles').scrollIntoView({block:'start'}));await pause(250);
const rg=await p.evaluate(()=>({g:[...document.querySelectorAll('#sw-regles .sw-rg-t b')].map(x=>x.textContent),fl:[...document.querySelectorAll('#sw-regles .sw-rg-t em')].map(x=>x.textContent),
  hors:document.querySelectorAll('#sw-regles .sw-rg-c.hors').length,sw:document.querySelectorAll('#sw-regles .sw-sw[role=switch]').length}));
ok(rg.g.length===3&&rg.fl.includes('À plat chaque soir à 22:59')&&rg.fl.includes('À plat chaque soir à 22:10')&&rg.hors===4&&rg.sw===4,'où swinguer : Apex, Topstep, TPT et leur heure de flat, quatre comptes avec une position gardée la nuit');
await clic('#sw-regles .sw-sw[data-k="TOP-1-C"]',350);
const nu=await p.evaluate(()=>({o:getUserData().swing.overnight['TOP-1-C'],c:document.querySelector('#sw-regles .sw-sw[data-k="TOP-1-C"]').getAttribute('aria-checked'),
  chip:[...document.querySelectorAll('#sw-pos .sw-al b')].some(x=>/Hors règle · Topstep/.test(x.textContent)),f:document.activeElement&&document.activeElement.dataset.f}));
ok(nu.o===true&&nu.c==='true'&&!nu.chip&&nu.f==='nuit-TOP-1-C','« Ce compte l’autorise » (Topstep) : écrit, la position n’y est plus hors règle, le focus gardé');
await shot('08_regles');

// ═══ 9. Le menu « Ma semaine » depuis une autre page ═══
await p.evaluate(()=>switchView('stats'));await pause(500);
await p.evaluate(()=>document.querySelector('.sidebar .nav-item[data-view="equation"]').click());await pause(900);
const al=await p.evaluate(()=>{const r=document.getElementById('sw-plan').getBoundingClientRect();return {v:currentView,top:r.top,h:innerHeight,f:document.activeElement&&document.activeElement.id}});
ok(al.v==='home'&&al.top>=0&&al.top<al.h*.6&&al.f==='sw-plan-t','« Plan de la semaine » (menu) depuis les Statistiques : l’accueil, ton plan à l’écran, le focus sur son titre');
await p.evaluate(()=>document.querySelector('.sidebar .nav-item[data-view="positions"]').click());await pause(900);
ok(await p.evaluate(()=>{const r=document.getElementById('sw-pos').getBoundingClientRect();return r.top>=0&&r.top<innerHeight*.6}),'« Mes positions » (menu) : tes positions à l’écran');

// ═══ 10. La Discipline en mode Swing ═══
await p.evaluate(()=>switchView('risk'));await pause(500);
await p.evaluate(()=>dscCfgOuvrir('tous'));await pause(500);
const db=await p.evaluate(()=>({cats:[...document.querySelectorAll('#dsc-cfg .dsc-bc .cpa-lab')].map(x=>x.textContent.trim()),t:[...document.querySelectorAll('#dsc-cfg .dsc-b b')].map(x=>x.textContent)}));
ok(db.cats.some(c=>/Les nuits et les week-ends/.test(c))&&db.cats.some(c=>/^Positions/.test(c))&&!db.cats.some(c=>/^Horaires/.test(c))&&db.t.includes('Revue du week-end faite')&&db.t.includes('Stop posé à l’entrée'),
  'la Discipline en Swing : la bibliothèque du swing (routine de la semaine, positions, les nuits et les week-ends, la taille, le mental)');
await p.evaluate(()=>{const b=[...document.querySelectorAll('#dsc-cfg .dsc-b')].find(x=>/Stop posé à l’entrée/.test(x.textContent));b.click()});await pause(300);
await p.evaluate(()=>dscCfgEnregistrer());await pause(500);
if(await p.evaluate(()=>!!document.querySelector('.jda-ov')))await p.click('.jda-ok').catch(()=>{});
const rs=await p.evaluate(()=>{const r=(getUserData().risk.regles||[]).find(x=>x.label==='Stop posé à l’entrée');const k=todayISO();
  const a=riskItems(k).map(x=>x.label);jdModeChoisir('scalping',{sans:1});const b=riskItems(k).map(x=>x.label);jdModeChoisir('swing',{sans:1});
  return {mode:r&&r.mode,swing:a,scal:b}});
ok(rs.mode==='swing'&&rs.swing.includes('Stop posé à l’entrée')&&rs.swing.includes('Équation du risque remplie')&&!rs.scal.includes('Stop posé à l’entrée')&&!rs.scal.includes('Plan de la semaine posé')&&rs.scal.includes('Équation du risque remplie'),
  'une règle ajoutée en Swing porte le mode Swing : dans la checklist du Swing, pas dans celle du Scalping (les règles d’avant restent dans les deux)');
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});dscCfgOuvrir('tous')});await pause(400);
ok(await p.evaluate(()=>[...document.querySelectorAll('#dsc-cfg .dsc-b b')].some(x=>x.textContent==='Équation du risque remplie')&&![...document.querySelectorAll('#dsc-cfg .dsc-b b')].some(x=>x.textContent==='Revue du week-end faite')),
  'en Scalping : la bibliothèque d’origine');
await p.evaluate(()=>{dscCfgFermer(true);jdModeChoisir('swing',{sans:1})});await pause(200);

// ═══ 11. La palette, Mon profil, le clavier de la bascule, le mouvement réduit ═══
await p.evaluate(()=>switchView('home'));await pause(600);
await p.keyboard.press('Control+k');await pause(300);
await p.fill('#jdk-q','mode');await pause(250);
const pal=await p.evaluate(()=>[...document.querySelectorAll('#jdk-l .jdk-it')].map(x=>x.textContent.trim()));
ok(pal.some(x=>/Passer en mode Scalping/.test(x)),'la palette ⌘K : « Passer en mode Scalping »');
await p.fill('#jdk-q','position');await pause(250);
ok(await p.evaluate(()=>[...document.querySelectorAll('#jdk-l .jdk-it')].some(x=>/Ouvrir une position/.test(x.textContent))),'la palette : « Ouvrir une position »');
await p.keyboard.press('Escape');await pause(200);
await p.evaluate(()=>window.scrollTo(0,0));
if(etroit){await p.focus('#jdm .jdm-rond');await p.keyboard.press('Enter')}else{await p.focus('#jdm .jdm-b[data-jdm="swing"]');await p.keyboard.press('ArrowLeft')}
await p.waitForFunction(()=>!document.getElementById('jdm-zoom').classList.contains('on'),null,{timeout:8000}).catch(()=>{});await pause(300);
const kb=await p.evaluate(()=>({m:getUserData().mode,f:document.activeElement&&(document.activeElement.classList.contains('jdm-rond')?'rond>'+document.activeElement.dataset.jdm:document.activeElement.dataset.jdm),sw:document.documentElement.classList.contains('jd-swing'),hero:getComputedStyle(document.querySelector('#view-home .home-hero')).display}));
ok(kb.m==='scalping'&&kb.f===(etroit?'rond>swing':'scalping')&&!kb.sw&&kb.hero!=='none','au clavier : '+(etroit?'Entrée sur le bouton rond':'←')+' revient au Scalping, le focus sur la bascule, l’accueil d’avant');
// Depuis une page qui n'a pas de version swing (le Dictionnaire) : la bascule mène au tableau de bord du nouveau mode,
// avec la transition (une section adaptée au swing, elle, se redessine sur place : voir swsections.mjs).
await p.evaluate(()=>switchView('dico'));await pause(500);
await basculer('swing');await pause(300);
const ap=await p.evaluate(()=>({z:document.getElementById('jdm-zoom').classList.contains('on'),v:currentView}));
await p.waitForFunction(()=>!document.getElementById('jdm-zoom').classList.contains('on'),null,{timeout:8000}).catch(()=>{});await pause(300);
const ap2=await p.evaluate(()=>({v:currentView,m:getUserData().mode,sw:getComputedStyle(document.getElementById('sw')).display,y:Math.round(scrollY),
  f:document.activeElement&&document.activeElement.closest&&!!document.activeElement.closest('#jdm')}));
ok(ap.z&&ap2.v==='home'&&ap2.m==='swing'&&ap2.sw==='block'&&ap2.y===0&&ap2.f,'depuis le Dictionnaire : la transition, puis le tableau de bord Swing, en haut de page, le focus sur la bascule');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));await pause(500);
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme')});
await basculer('swing');await pause(150);
const calme=await p.evaluate(()=>({sw:document.documentElement.classList.contains('jd-swing'),z:(document.getElementById('jdm-zoom')||{classList:{contains:()=>false}}).classList.contains('on'),
  anim:[...document.querySelectorAll('#sw *')].filter(e=>e.getAnimations&&e.getAnimations().some(a=>a.playState==='running')).length}));
ok(calme.sw&&!calme.z&&calme.anim===0,'en mouvement réduit : la bascule tout de suite, sans transition ni animation');
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));
await p.evaluate(()=>openSettings());await pause(500);
const pf=await p.evaluate(()=>({b:[...document.querySelectorAll('#pf-mode [role=radio]')].map(x=>x.textContent+':'+x.getAttribute('aria-checked'))}));
ok(pf.b.join()==='Scalping:false,Swing:true','Mon profil → Préférences : « Mode du tableau de bord », Swing coché');
await p.evaluate(()=>document.querySelector('#pf-mode [role=radio]').click());await pause(300);
ok(await p.evaluate(()=>getUserData().mode==='scalping'&&document.querySelector('#pf-mode [aria-checked=true]').textContent==='Scalping'),'choisir Scalping dans Mon profil');
await p.evaluate(()=>{closeSettings();jdModeChoisir('swing',{sans:1})});await pause(500);

// L'ancien thème n'a qu'un mode.
const v1=await p.evaluate(()=>{document.documentElement.classList.remove('v2');const r=jdMode();document.documentElement.classList.add('v2');return r});
ok(v1==='scalping','l’ancien thème n’a que le mode Scalping');

// ═══ 12. L'onboarding ═══
const ob=await p.evaluate(()=>{OB.s=OB.s||{};const avant=OB.s.styles;OB.s.styles=['Swing'];const a=obBiblio('routine').map(x=>x[0]);const n=obModeNote(['Swing']);const n2=obModeNote(['Scalping','Swing']);
  OB.s.styles=['Scalping'];const b=obBiblio('routine').map(x=>x[0]);OB.s.styles=avant;return {a,b,n,n2}});
ok(ob.a[0]==='Plan de la semaine posé'&&ob.b[0]==='Équation du risque remplie'&&/tableau de bord Swing/.test(ob.n)&&/les deux tableaux de bord/.test(ob.n2),
  'l’onboarding : la routine du swing pour un trader qui ne fait que du swing ; la note sous « Ton style » dit le tableau de bord qu’il aura');

// ═══ 13. Rien de natif, rien qui déborde, des cibles de 40 px ═══
await p.evaluate(()=>{switchView('home');window.scrollTo(0,0)});await pause(1200);
const au=await p.evaluate(m=>{
  const zone=[document.getElementById('sw'),document.getElementById('jdm')];
  const t=zone.reduce((n,z)=>n+z.querySelectorAll('[title]').length,0),sel=zone.reduce((n,z)=>n+z.querySelectorAll('select,input[type=checkbox],input[type=radio]').length,0);
  const deb=[];document.querySelectorAll('#sw .sw-b, #sw .sw-p, #sw .sw-j, #sw .sw-cd').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1&&!e.closest('.sw-sem,.sw-cal-g'))deb.push(e.id||e.className)});
  const petits=[];if(m)document.querySelectorAll('#sw button, #sw [role=radio], #sw [role=switch], #sw [role=slider]').forEach(b=>{const r=b.getBoundingClientRect();if(r.width&&(r.height<40||r.width<40))petits.push((b.dataset.f||b.className)+' '+Math.round(r.width)+'×'+Math.round(r.height))});
  return {t,sel,h:document.documentElement.scrollWidth>innerWidth+1,deb,petits:petits.slice(0,8)}},mobile);
ok(!au.t&&!au.sel,'ni title, ni select, ni case ou bouton radio natifs');
ok(!au.h&&!au.deb.length,'rien ne déborde de la page'+(au.deb.length?' '+JSON.stringify(au.deb):''));
if(mobile)ok(!au.petits.length,'au doigt : des cibles de 40 px au moins'+(au.petits.length?' '+JSON.stringify(au.petits):''));
await clic('#sw-salle [data-sw="pos-ouvrir"]',450);
const auf=await p.evaluate(m=>{const f=document.getElementById('sw-f'),r=f.querySelector('.sw-f-box').getBoundingClientRect();
  const petits=[];if(m)f.querySelectorAll('button').forEach(b=>{const q=b.getBoundingClientRect();if(q.width&&q.height<40)petits.push((b.dataset.swf||b.className)+' '+Math.round(q.height))});
  return {t:f.querySelectorAll('[title]').length,dans:r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,petits:petits.slice(0,6)}},mobile);
ok(!auf.t&&auf.dans&&!auf.petits.length,'la feuille : dans l’écran, aucun title'+(mobile?', des cibles de 40 px':'')+(auf.petits.length?' '+JSON.stringify(auf.petits):''));
await shot('09_feuille');
await p.keyboard.press('Escape');await pause(300);
ok(!natives.length,'aucune fenêtre native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.join(' | '):''));
await fin();
