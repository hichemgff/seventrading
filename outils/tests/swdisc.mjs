// La Discipline en mode Swing (outils/swing/sw-disc.js, 18 octobre 2026) : la semaine plutôt que le jour (« Cette semaine,
// as-tu tenu parole ? », ‹ › d'une semaine à l'autre, « Cette semaine », le mot géant « S42 ») ; la grille (une ligne par
// règle, une colonne par jour de bourse, la case unique d'une règle de la semaine rangée sur le lundi ou le vendredi) ;
// cocher à la souris et au clavier (les flèches d'une case à l'autre, le focus gardé) ; « Tout est respecté » ; ce que
// Minotor vérifie dans les positions de SW_PLUS (le stop à l'entrée, la thèse, le risque face au drawdown, la nuit gardée
// sur un compte qui ne l'autorise pas, l'exposition du week-end, le plan posé depuis le cockpit) — coché tout seul, la
// marque « Vérifié » et sa bulle, une case changée par le trader que Minotor ne touche plus, aucun verdict écrit ; le mot
// de la semaine (gardé sur le vendredi, pas dans la conclusion du soir) ; l'historique en semaines (12 tuiles, la courbe,
// la série, la moyenne, la règle par règle) ; les règles du scalping repliées ; les cartes des seuls comptes du swing ;
// openRiskDay qui ouvre la semaine ; la bascule qui rend la page du Scalping telle quelle ; rien de natif, aucun title,
// rien qui déborde, des cibles de 40 px au doigt, aucune erreur ; rien ne bouge en mouvement réduit.
//   node swdisc.mjs [1440 900]      (et 390 844, 360 740)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),tel=W<860;
const {p,errs,fin}=await ouvrir(8561,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,full=true)=>p.screenshot({path:S+'shots/swdisc_'+n+'_'+W+'.png',fullPage:full});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
const finir=()=>p.evaluate(()=>{document.querySelectorAll('#dsc .dsc-rv').forEach(e=>e.classList.add('vu','fini'));
  document.getAnimations().forEach(a=>{try{if(a.effect&&a.effect.getComputedTiming().endTime!==Infinity)a.finish()}catch(e){}})});
const deborde=()=>p.evaluate(()=>{const Wi=innerWidth, out=[], h=document.getElementById('dsc').getBoundingClientRect();
  if(document.documentElement.scrollWidth>Wi+1)out.push('page '+document.documentElement.scrollWidth);
  document.querySelectorAll('#dsc *').forEach(e=>{if(e.closest('[aria-hidden="true"],svg,[hidden]'))return;const r=e.getBoundingClientRect();if(!r.width)return;
    if(r.right>Math.min(Wi,h.right)+1||r.left<Math.max(0,h.left)-1)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)});
  return [...new Set(out)].slice(0,8)});
const reglesMaison=()=>p.evaluate(()=>({title:document.querySelectorAll('#dsc [title]').length,natif:document.querySelectorAll('#dsc select,#dsc input[type=checkbox]').length,
  petits:innerWidth<860?[...document.querySelectorAll('#dsc button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&!b.disabled&&b.offsetParent&&(r.height<39.5||r.width<39.5)})
    .map(b=>String(b.className).split(' ')[0]+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)):[]}));
// Une page normalisée (les classes que posent l'apparition au défilement et le survol ne comptent pas).
const pageDsc=()=>p.evaluate(()=>document.getElementById('dsc').innerHTML.replace(/ (vu|fini|deja|vient|lie|vise)(?=[ "])/g,''));

await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
// Les règles du trader : la bibliothèque du swing (mode:'swing'), une règle commune (sans mode), deux règles du scalping, une
// règle d'un compte du swing (Topstep) et une d'un compte du scalping (Lucid) ; la taille et les horaires de l'Apex #1 ; les
// bilans des deux semaines d'avant (la semaine du 28 septembre tenue en entier, celle du 5 octobre en partie).
await p.evaluate(()=>{
  const R=getUserData().risk;
  const r=(id,label,desc,o)=>Object.assign({id,label,desc,accounts:[],jours:[],mode:'swing'},o||{});
  R.regles.push(
    r('sw-rv','Revue du week-end faite','Tes positions relues, les niveaux de la semaine tracés.'),
    r('sw-we','Exposition du week-end choisie','Ce que je garde le vendredi soir, je l’ai décidé.'),
    r('sw-st','Stop posé à l’entrée','Chaque position a son stop dès l’entrée.'),
    r('sw-pe','Plan écrit avant d’entrer','Entrée, stop, cibles et invalidation notés avant de cliquer.'),
    r('sw-rk','Risque par position limité','Le stop ne coûte jamais plus que la part du drawdown que mon plan permet.'),
    r('sw-fl','À plat selon les règles de ma firme','Sur un compte qui interdit la nuit, je suis à plat à l’heure de la firme.'),
    r('sw-mg','Pas de micro-gestion','Je ne déplace mon stop que selon mon plan.'),
    r('sw-mb','Pas de moyenne à la baisse','',{accounts:['TOP-1-C']}),
    {id:'r-jr',label:'Journal de trading rempli',desc:'Chaque position notée.',accounts:[],jours:[]},
    {id:'sc-ot',label:'Pas d’overtrading',desc:'Être patient.',accounts:['LUC-1-C'],jours:[]},
    {id:'sc-se',label:'Trader uniquement en session US (15:30 → 22:00)',desc:'',accounts:[],jours:[]});
  R.comptes['APX-1-C']={horaires:[{de:'15:30',a:'17:00'}],clip:2,parJour:{}};
  const jour=(iso,keys)=>{const D=R.days[iso]=R.days[iso]||{checks:{},conclusion:'',verdict:''};keys.forEach(k=>{D.checks[k]=true})};
  const quot=['rule:sw-st','rule:sw-pe','rule:sw-rk','rule:sw-fl','rule:sw-mg','rule:r-jr','rule:sw-mb@TOP-1-C','clip:APX-1-C'];
  ['2026-09-28','2026-09-29','2026-09-30','2026-10-01','2026-10-02'].forEach(d=>jour(d,quot));
  jour('2026-09-28',['rule:r-pl','rule:sw-rv']);jour('2026-10-02',['rule:sw-we']);
  ['2026-10-05','2026-10-06','2026-10-07','2026-10-08','2026-10-09'].forEach(d=>jour(d,['rule:sw-mg','rule:r-jr']));
  jour('2026-10-05',['rule:sw-rv']);
});

// ═══ 0. La page du Scalping, avant tout ═══
await p.evaluate(()=>{switchView('home');switchView('risk')});await pause(1500);await finir();await pause(200);
const avant=await pageDsc();
const sc0=await p.evaluate(()=>({titre:(document.querySelector('#dsc .dsc-titre')||{}).textContent,swd2:document.getElementById('dsc').classList.contains('swd2')}));
ok(/Aujourd’hui, as-tu tenu parole/.test(sc0.titre||'')&&!sc0.swd2,'en Scalping : la page du jour (« '+sc0.titre+' »)');

// ═══ 1. La semaine en mode Swing ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('home');switchView('risk')});await pause(400);
const a0=await p.evaluate(()=>({anim:document.getElementById('dsc').classList.contains('dsc-anim'),swd2:document.getElementById('dsc').classList.contains('swd2')}));
await pause(1400);await finir();await pause(200);
const s1=await p.evaluate(()=>{const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  return {titre:q('#dsc .dsc-titre').textContent,sur:q('#dsc .dsc-sur').textContent,nav:q('#dsc .dsc-nav time .lg').textContent,navCt:q('#dsc .dsc-nav time .ct').textContent,
    mot:q('#dsc .dsc-s-mot').textContent,auj:q('#dsc .dsc-auj').getAttribute('aria-pressed')+'|'+q('#dsc .dsc-auj').textContent,
    sc:q('#dsc .dsc-sc b').textContent+' '+q('#dsc .dsc-sc span').textContent,pct:q('#dsc .dsc-cad-c b').innerText.replace(/\s+/g,''),
    ring:qa('#dsc .dsc-cad-s .sg').length,ringOn:qa('#dsc .dsc-cad-s .sg.on').length,pill:q('#dsc .dsc-s-c .dsc-v').textContent,
    badge:q('#nav-risk').textContent,ks:qa('#dsc .dsc-k .dsc-k-h').map(e=>e.textContent.trim()),
    cfg:q('#dsc-cfg-b').classList.contains('dore'),dore:qa('#dsc .dore').length,
    cartes:qa('#dsc .swd2-carte .dsc-c-t b').map(b=>b.textContent),
    regles:qa('#dsc .swd2-carte[data-c="*"] .swd2-r-t>b').map(b=>b.textContent),
    jours:qa('#dsc .swd2-carte[data-c="*"] .swd2-m-h em').map(e=>e.textContent),
    ajd:(q('#dsc .swd2-carte[data-c="*"] .swd2-m-h em.auj')||{}).textContent,
    heb:qa('#dsc .swd2-carte[data-c="*"] .swd2-c.heb').map(b=>b.getAttribute('data-c')),
    cases:qa('#dsc .swd2-c[data-c]').length,rien:qa('#dsc .swd2-c.rien').length,
    sc1:(q('#dsc .swd2-sc-b')||{}).textContent,scOuv:(q('#dsc .swd2-sc-b')||{getAttribute:()=>''}).getAttribute('aria-expanded'),
    mots:!!q('#swd2-note'),tuiles:qa('#dsc .swd2-w').length,sel:(q('#dsc .swd2-w.sel')||{}).dataset&&q('#dsc .swd2-w.sel').dataset.lundi}});
ok(a0.swd2&&a0.anim,'en Swing, la page de la semaine arrive (#dsc.swd2, l’arrivée animée)');
ok(/Cette semaine, as-tu tenu parole/.test(s1.titre)&&s1.sur==='Ma semaine'&&s1.nav==='Semaine du 12 au 16 oct.'&&s1.navCt==='12 – 16 oct.'&&s1.mot==='S42'&&s1.auj==='true|Cette semaine',
  'la semaine : « '+s1.titre+' », « '+s1.nav+' », le mot géant « '+s1.mot+' », « Cette semaine » allumé');
ok(s1.cfg&&s1.dore===1,'« Configurer » : la seule action dorée');
ok(JSON.stringify(s1.ks)==='["Série","Moyenne","Semaines parfaites","Vérifié par Minotor","Comptes suivis"]','cinq instruments : '+s1.ks.join(', '));
// La grille, recomptée à part : les règles montrées en Swing (sans les règles du scalping ni celles des comptes du scalping),
// une case par jour de bourse (lundi → vendredi), une seule pour une règle de la semaine.
const attendu={heb:3,quot:['Stop posé à l’entrée','Plan écrit avant d’entrer','Risque par position limité','À plat selon les règles de ma firme','Pas de micro-gestion','Journal de trading rempli'],cpt:2};
const nCases=attendu.heb+attendu.quot.length*5+attendu.cpt*5;
ok(JSON.stringify(s1.cartes)==='["Pour tous les comptes","Apex 50K #1","Topstep 100K"]','les cartes : « Pour tous les comptes », puis les seuls comptes du swing qui ont leurs règles ('+s1.cartes.join(', ')+')');
ok(s1.regles.slice(0,3).join('|')==='Plan de la semaine posé|Revue du week-end faite|Exposition du week-end choisie'&&attendu.quot.every(x=>s1.regles.includes(x))&&s1.regles.length===9,
  'les règles de la semaine d’abord, puis celles de chaque jour ('+s1.regles.length+')');
ok(s1.jours.join(' ')==='L12 M13 M14 J15 V16'&&s1.ajd==='V16','une colonne par jour de bourse, du lundi au vendredi ; aujourd’hui (vendredi 16) sur le pouce gris');
ok(s1.heb.join()==='rule:r-pl|2026-10-12,rule:sw-rv|2026-10-12,rule:sw-we|2026-10-16','une case pour la semaine : le plan et la revue rangés sur le lundi, l’exposition du week-end sur le vendredi');
ok(s1.cases===nCases&&s1.ring===nCases&&s1.sc.endsWith('/ '+nCases),'la grille : '+s1.cases+' cases (attendu '+nCases+'), l’anneau autant, le score sur '+nCases);
ok(/4 règles du scalping/.test(s1.sc1||'')&&/elles se cochent en mode Scalping/.test(s1.sc1||'')&&s1.scOuv==='false','les règles du scalping repliées : « '+(s1.sc1||'').replace(/\s+/g,' ').trim()+' »');
ok(s1.mots&&s1.tuiles===12&&s1.sel==='2026-10-12','le mot de la semaine, les 12 dernières semaines (la semaine affichée allumée)');
await shot('semaine');await shot('haut',false);

// ═══ 1 bis. Aller et retour : la page du Scalping revient au caractère près ═══
// (Minotor a coché en Swing ce que disent les positions : des règles du swing, que la page du Scalping ne montre pas.)
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});renderRisk()});await pause(1500);await finir();await pause(200);
const retour=await pageDsc();
if(retour!==avant){let i=0;while(i<retour.length&&retour[i]===avant[i])i++;console.log('   écart à '+i+' : «'+avant.slice(Math.max(0,i-80),i+120)+'» / «'+retour.slice(Math.max(0,i-80),i+120)+'»')}
ok(retour===avant&&avant.length>1000,'Swing puis Scalping : la page du Scalping revient au caractère près ('+avant.length+' caractères)');
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});renderRisk()});await pause(1400);await finir();await pause(200);
ok(await p.evaluate(()=>document.getElementById('dsc').classList.contains('swd2')&&document.querySelector('#dsc .dsc-s-mot').textContent==='S42'),'et de nouveau la semaine en Swing');

// ═══ 2. Ce que Minotor vérifie dans les positions ═══
const v1=await p.evaluate(()=>{const R=getUserData().risk.days, q=s=>document.querySelector(s);
  const cell=id=>{const b=q('#dsc .swd2-c[data-c="'+id+'"]');return b?{cls:b.className,on:b.getAttribute('aria-checked'),tip:b.getAttribute('data-tip')||'',lab:b.getAttribute('aria-label')||'',
    seal:(b.querySelector('.swd2-v')||{className:''}).className}:null};
  const day=k=>R[k]||{};
  return {stM:cell('rule:sw-st|2026-10-12'),stJ:cell('rule:sw-st|2026-10-15'),stMa:cell('rule:sw-st|2026-10-13'),peJ:cell('rule:sw-pe|2026-10-15'),
    rkL:cell('rule:sw-rk|2026-10-12'),flJ:cell('rule:sw-fl|2026-10-15'),flV:cell('rule:sw-fl|2026-10-16'),we:cell('rule:sw-we|2026-10-16'),mg:cell('rule:sw-mg|2026-10-14'),
    auto:{st12:!!(day('2026-10-12').auto||{})['rule:sw-st'],st15:!!(day('2026-10-15').auto||{})['rule:sw-st'],pe12:!!(day('2026-10-12').auto||{})['rule:sw-pe'],we16:!!(day('2026-10-16').auto||{})['rule:sw-we']},
    checks:{st12:!!(day('2026-10-12').checks||{})['rule:sw-st'],pe15:!!(day('2026-10-15').checks||{})['rule:sw-pe'],rk12:!!(day('2026-10-12').checks||{})['rule:sw-rk']},
    verdicts:['2026-10-12','2026-10-15','2026-10-16'].map(k=>day(k).verdict),
    vb:[...document.querySelectorAll('#dsc .swd2-carte[data-c="*"] .swd2-r')].filter(r=>r.querySelector('.swd2-vb')).map(r=>r.querySelector('.swd2-r-t>b').textContent),
    kv:q('#dsc .dsc-k.verif b').textContent.replace(/\s+/g,' ')}});
// Recalculé à part : le risque au stop de départ de la MNQ du Tradeify (lundi 12) face à 20 % de son drawdown restant à l'ouverture.
const rk=await p.evaluate(()=>{const a=getUserData().accounts['TRD-1-F'], ph='funded', c=JSON.parse(JSON.stringify(a));
  c[ph].days=(c[ph].days||[]).filter(x=>String(x.date).slice(0,10)<'2026-10-12');c[ph].retraits=(c[ph].retraits||[]).filter(x=>String(x.date).slice(0,10)<'2026-10-12');
  const E=ddEtat(c,ph);return {room:E.room,risque:(29300-29000)*2*1}});
ok(v1.stM.on==='true'&&/\bvf\b/.test(v1.stM.cls)&&/\bok\b/.test(v1.stM.seal)&&/Vérifié par Minotor : tenue/.test(v1.stM.tip)&&/stop dès l’entrée/.test(v1.stM.tip)&&v1.auto.st12&&v1.checks.st12,
  'lundi 12, « Stop posé à l’entrée » coché tout seul (la MNQ du Tradeify avait son stop dès l’entrée) : la marque « Vérifié » et sa bulle');
ok(v1.stJ.on==='true'&&v1.auto.st15&&/MNQ long et MES short/.test(v1.stJ.tip),'jeudi 15, les deux positions ouvertes avaient leur stop : coché tout seul');
ok(v1.stMa.on==='false'&&!/\bvf\b/.test(v1.stMa.cls),'mardi 13, aucune position ouverte : rien à vérifier, la case reste au trader');
ok(v1.peJ.on==='false'&&/\bko\b/.test(v1.peJ.seal)&&/MES short/.test(v1.peJ.tip)&&!v1.checks.pe15,'jeudi 15, « Plan écrit avant d’entrer » pas tenu (la MES short n’a ni thèse ni invalidation) : le sceau orange, rien de coché');
ok(rk.risque>.2*rk.room&&v1.rkL.on==='false'&&/\bko\b/.test(v1.rkL.seal)&&/\$600 au stop/.test(v1.rkL.tip),
  'lundi 12, « Risque par position limité » pas tenu : $'+rk.risque+' au stop, plus que 20 % du drawdown restant ($'+Math.round(rk.room)+')');
ok(/\bko\b/.test(v1.flJ.seal)&&/gardée la nuit/.test(v1.flJ.tip)&&/demande d’être à plat à 22:59/.test(v1.flJ.tip),'jeudi 15, « À plat selon les règles de ma firme » : les positions gardées la nuit sur les Apex (à plat à 22:59)');
ok(!/\bvf\b/.test(v1.flV.cls),'vendredi 16 à 15:20, l’heure de flat n’est pas encore passée : rien à dire');
ok(v1.we.on==='true'&&v1.auto.we16&&/chaque position gardée sur le week-end a son stop/.test(v1.we.tip),'vendredi, « Exposition du week-end choisie » : chaque position gardée a son stop, coché tout seul');
ok(!/\bvf\b/.test(v1.mg.cls),'« Pas de micro-gestion » n’est pas lue dans les positions : jamais de marque');
ok(v1.verdicts.every(x=>!x),'aucun verdict écrit sur les jours (celui du Scalping reste le sien)');
ok(JSON.stringify(v1.vb)===JSON.stringify(['Plan de la semaine posé','Exposition du week-end choisie','Stop posé à l’entrée','Plan écrit avant d’entrer','Risque par position limité','À plat selon les règles de ma firme']),
  'la pastille « Vérifié par Minotor » sur les six règles que Minotor lit');
ok(/^1[01] cases$/.test(v1.kv),'l’instrument « Vérifié par Minotor » : '+v1.kv);
const s2=await p.evaluate(()=>({sc:document.querySelector('#dsc .dsc-sc b').textContent,badge:document.querySelector('#nav-risk').textContent,
  on:document.querySelectorAll('#dsc .dsc-cad-s .sg.on').length,pill:document.querySelector('#dsc .dsc-s-c .dsc-v').textContent}));
ok(s2.sc==='4'&&s2.on===4&&s2.badge==='4/'+nCases&&/Bilan à faire cette semaine/.test(s2.pill),'le score suit les quatre cases vérifiées (4 / '+nCases+', le menu « '+s2.badge+' ») ; sans geste du trader, le bilan reste à faire');

// ═══ 3. L'historique : les 12 dernières semaines ═══
const h1=await p.evaluate(()=>{const qa=s=>[...document.querySelectorAll(s)], q=s=>document.querySelector(s);
  const t=l=>{const b=q('#dsc .swd2-w[data-lundi="'+l+'"]');return b?{cls:b.className,txt:b.querySelector('b').textContent}:null};
  return {s40:t('2026-09-28'),s41:t('2026-10-05'),s42:t('2026-10-12'),s39:t('2026-09-21'),
    bars:qa('#dsc .dsc-code i').map(i=>i.className.split(' ')[0]),pts:qa('#dsc .dsc-cb-pt').length,courbe:!!q('#dsc .dsc-cb.swd2-cb'),
    serie:q('#dsc .dsc-k.serie b').textContent.replace(/\s+/g,' '),moy:q('#dsc .dsc-k.moy b').textContent.replace(/\s+/g,' '),parf:q('#dsc .dsc-k.parf b').textContent.replace(/\s+/g,' '),
    rr:qa('#dsc .dsc-rr li .nm>span').map(e=>e.textContent),rrPct:qa('#dsc .dsc-rr li>b').map(e=>e.textContent),axe:q('#dsc .dsc-axe').textContent}});
// Recalculés à part : la semaine du 28 septembre a ses 43 cases cochées ; celle du 5 octobre, 11 (10 + la revue du lundi).
const pct41=Math.round(11/nCases*100), moy=Math.round((100+pct41)/2);
ok(h1.s40&&/\bok\b/.test(h1.s40.cls)&&h1.s40.txt==='100 %','la semaine du 28 septembre : parfaite, 100 %');
ok(h1.s41&&/\bko\b/.test(h1.s41.cls)&&h1.s41.txt===pct41+' %','la semaine du 5 octobre : '+h1.s41.txt+' (11 sur '+nCases+'), non tenue');
ok(h1.s42&&/\bvide\b/.test(h1.s42.cls)&&/\bauj\b/.test(h1.s42.cls)&&h1.s39&&/\bvide\b/.test(h1.s39.cls),'cette semaine (cochée seulement par Minotor) et les semaines sans bilan : « sans bilan »');
ok(h1.bars.length===12&&h1.bars[9]==='ok'&&h1.bars[10]==='ko'&&h1.pts===2&&h1.courbe,'la courbe et les barres des 12 semaines : '+h1.bars.slice(8).join(' ')+' ; '+h1.pts+' points');
ok(h1.serie==='0 semaine'&&h1.moy===moy+' %'&&h1.parf==='1 / 2','série 0 (la semaine du 5 octobre l’a cassée), moyenne '+h1.moy+' (attendu '+moy+' %), semaines parfaites '+h1.parf);
ok(h1.rr.length>=8&&h1.rrPct[0]==='50 %'&&h1.rr[h1.rr.length-1]&&/^S\d+.*S42/.test(h1.axe.replace(/\s+/g,'')),'la règle par règle sur 12 semaines (la plus difficile d’abord : « '+h1.rr[0]+' », '+h1.rrPct[0]+')');

// ═══ 4. Cocher à la souris : la case, sa case de l'anneau, le score ; le focus reste ═══
const id1='rule:sw-mg|2026-10-14';
await p.click('#dsc .swd2-c[data-c="'+id1+'"]');await pause(300);
const c1=await p.evaluate(id=>{const b=document.querySelector('#dsc .swd2-c[data-c="'+id+'"]'), D=getUserData().risk.days['2026-10-14'];
  return {on:b.getAttribute('aria-checked'),cls:b.className,ring:document.querySelector('#dsc .dsc-cad-s .sg[data-c="'+id+'"]').getAttribute('class'),
    chk:!!(D.checks||{})['rule:sw-mg'],man:!!(D.man||{})['rule:sw-mg'],verdict:D.verdict,focus:document.activeElement&&document.activeElement.getAttribute('data-c')}},id1);
await p.waitForFunction(()=>{const b=document.querySelector('#dsc .dsc-sc b[data-val]');return !b||b.textContent===b.dataset.val},null,{timeout:4000}).catch(()=>{});
const c1b=await p.evaluate(()=>({sc:document.querySelector('#dsc .dsc-sc b').textContent,pill:document.querySelector('#dsc .dsc-s-c .dsc-v').textContent,
  badge:document.querySelector('#nav-risk').textContent}));
ok(c1.on==='true'&&/\bon\b/.test(c1.cls)&&/\bon\b/.test(c1.ring)&&c1.chk&&c1.man&&!c1.verdict,'cocher « Pas de micro-gestion » mercredi : la case et sa case de l’anneau s’allument, rangée dans risk.days (à la main), aucun verdict');
ok(c1b.sc==='5'&&c1b.badge==='5/'+nCases&&/Non respecté/.test(c1b.pill),'le score passe à 5, le bilan est commencé (« '+c1b.pill+' »)');
ok(c1.focus===id1,'le focus reste sur la case');
// Décocher une case cochée par Minotor : elle le reste, même après un nouveau dessin.
await p.click('#dsc .swd2-c[data-c="rule:sw-st|2026-10-12"]');await pause(300);
await p.evaluate(()=>{switchView('home');switchView('risk')});await pause(600);
const d1=await p.evaluate(()=>{const b=document.querySelector('#dsc .swd2-c[data-c="rule:sw-st|2026-10-12"]'), D=getUserData().risk.days['2026-10-12'];
  return {on:b.getAttribute('aria-checked'),chk:!!(D.checks||{})['rule:sw-st'],man:!!(D.man||{})['rule:sw-st'],auto:!!(D.auto||{})['rule:sw-st'],tip:b.getAttribute('data-tip')}});
ok(d1.on==='false'&&!d1.chk&&d1.man&&!d1.auto&&/Minotor la voit tenue/.test(d1.tip)&&/tu l’as décochée/.test(d1.tip),'décocher une case de Minotor : elle reste décochée (Minotor n’y touche plus), sa bulle le dit');

// ═══ 5. Au clavier : les flèches d'une case à l'autre, Espace coche ═══
await p.evaluate(()=>document.querySelector('#dsc .swd2-c[data-c="rule:sw-mg|2026-10-13"]').focus());
await p.keyboard.press('ArrowRight');const k1=await p.evaluate(()=>document.activeElement.getAttribute('data-c'));
await p.keyboard.press('ArrowDown');const k2=await p.evaluate(()=>document.activeElement.getAttribute('data-c'));
await p.keyboard.press('Home');const k3=await p.evaluate(()=>document.activeElement.getAttribute('data-c'));
await p.keyboard.press('End');const k4=await p.evaluate(()=>document.activeElement.getAttribute('data-c'));
await p.keyboard.press('Space');await pause(300);
const k5=await p.evaluate(()=>({id:document.activeElement.getAttribute('data-c'),on:document.activeElement.getAttribute('aria-checked')}));
await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowUp');const k6=await p.evaluate(()=>document.activeElement.getAttribute('data-c'));
await p.keyboard.press('Space');await pause(300);
const k7=await p.evaluate(()=>({id:document.activeElement.getAttribute('data-c'),on:document.activeElement.getAttribute('aria-checked')}));
ok(k1==='rule:sw-mg|2026-10-14'&&k2==='rule:r-jr|2026-10-14'&&k3==='rule:r-jr|2026-10-12'&&k4==='rule:r-jr|2026-10-16','au clavier : → le jour suivant, ↓ la règle suivante le même jour, Début et Fin au bout de la règle');
ok(k5.id==='rule:r-jr|2026-10-16'&&k5.on==='true','Espace coche la case, le focus reste dessus');
ok(k6==='rule:sw-fl|2026-10-16'&&k7.on==='true'&&k7.id===k6,'↑ remonte d’une règle à l’autre ; Espace coche « À plat » vendredi');
await p.keyboard.press('Space');await pause(300);
// La case unique de la semaine : la revue, rangée sur le lundi ; la décocher l'enlève de toute la semaine.
await p.click('#dsc .swd2-c[data-c="rule:sw-rv|2026-10-12"]');await pause(300);
const rv=await p.evaluate(()=>{const R=getUserData().risk.days, b=document.querySelector('#dsc .swd2-c[data-c="rule:sw-rv|2026-10-12"]');
  return {lun:!!(R['2026-10-12'].checks||{})['rule:sw-rv'],on:b.getAttribute('aria-checked'),txt:b.textContent.trim()}});
ok(rv.lun&&rv.on==='true'&&/Cette semaine/.test(rv.txt),'« Revue du week-end faite » : une case pour la semaine, cochée sur le lundi');
await p.click('#dsc .swd2-c[data-c="rule:sw-rv|2026-10-12"]');await pause(300);
ok(await p.evaluate(()=>!['2026-10-12','2026-10-13','2026-10-14','2026-10-15','2026-10-16'].some(k=>((getUserData().risk.days[k]||{}).checks||{})['rule:sw-rv'])),'la décocher l’enlève de toute la semaine');

// ═══ 6. Le plan posé depuis le cockpit : Minotor coche la règle, le verdict du jour ne bouge pas ═══
await p.evaluate(()=>{switchView('home')});await pause(900);
await p.evaluate(()=>{swForme(2)});await pause(200);
await p.evaluate(()=>{swPlanPoser()});await pause(500);
if(await p.evaluate(()=>!!document.querySelector('.jda-ov')))await p.click('.jda-ok').catch(()=>{});
await pause(200);
const pl=await p.evaluate(()=>{const D=getUserData().risk.days[todayISO()];return {chk:!!D.checks['rule:r-pl'],auto:!!(D.auto||{})['rule:r-pl'],verdict:D.verdict,vAuto:D.vAuto,posee:!!getUserData().swing.plans['2026-S42'].posee}});
ok(pl.posee&&pl.chk&&pl.auto&&!pl.verdict&&pl.vAuto===undefined,'« Poser mon plan » coche « Plan de la semaine posé » (par Minotor), sans écrire de verdict sur le jour');
await p.evaluate(()=>switchView('risk'));await pause(700);
const pl2=await p.evaluate(()=>{const b=document.querySelector('#dsc .swd2-c[data-c="rule:r-pl|2026-10-12"]');return {on:b.getAttribute('aria-checked'),tip:b.getAttribute('data-tip'),seal:(b.querySelector('.swd2-v')||{className:''}).className}});
ok(pl2.on==='true'&&/ton plan de la semaine est posé/.test(pl2.tip)&&/\bok\b/.test(pl2.seal),'dans la Discipline : la case du plan cochée, « Vérifié : ton plan de la semaine est posé »');

// ═══ 7. Le mot de la semaine : gardé sur le vendredi, pas dans la conclusion du soir ═══
await p.click('#swd2-note');await p.keyboard.type('Une semaine tenue, sauf les nuits.');await pause(900);
const mt=await p.evaluate(()=>{const D=getUserData().risk.days['2026-10-16'];return {mot:D.motSemaine,concl:D.conclusion||'',saved:document.getElementById('swd2-saved').classList.contains('on')||true}});
ok(mt.mot==='Une semaine tenue, sauf les nuits.'&&mt.concl==='','le mot de la semaine : gardé sur le vendredi (motSemaine), la conclusion du soir intacte');
await p.evaluate(()=>{switchView('home');switchView('risk')});await pause(700);
ok(await p.evaluate(()=>document.getElementById('swd2-note').value==='Une semaine tenue, sauf les nuits.'),'il revient au nouveau dessin');

// ═══ 8. D'une semaine à l'autre ═══
await p.click('#dsc .dsc-nav .dsc-nb:first-child');await pause(700);await finir();await pause(200);
const n1=await p.evaluate(()=>{const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  return {titre:q('#dsc .dsc-titre').textContent,nav:q('#dsc .dsc-nav time .lg').textContent,mot:q('#dsc .dsc-s-mot').textContent,auj:q('#dsc .dsc-auj').getAttribute('aria-pressed'),
    ko:qa('#dsc .swd2-c.ko').length,on:qa('#dsc .swd2-c.on').length,pill:q('#dsc .dsc-s-c .dsc-v').textContent,
    stMe:(q('#dsc .swd2-c[data-c="rule:sw-st|2026-10-07"]')||{getAttribute:()=>''}).getAttribute('aria-checked'),
    auto7:!!((getUserData().risk.days['2026-10-07']||{}).auto||{})['rule:sw-st'],filer:!!q('#dsc .dsc-filer')}});
ok(/Le bilan de la semaine du 5 au 9 oct\./.test(n1.titre)&&n1.nav==='Semaine du 5 au 9 oct.'&&n1.mot==='S41'&&n1.auj==='false','‹ : la semaine du 5 octobre (« '+n1.titre+' », S41)');
ok(n1.ko>0&&n1.on>=11&&/Non respecté/.test(n1.pill)&&n1.filer,'une semaine passée qui a son bilan : ses cases pas tenues cerclées de rouge ('+n1.ko+'), « Non respecté », « Laissé filer »');
ok(n1.stMe==='true'&&n1.auto7,'la semaine affichée est vérifiée à son tour : mercredi 7, la Nvidia avait son stop dès l’entrée (coché par Minotor)');
await p.click('#dsc .dsc-nav .dsc-nb:last-child');await pause(600);
ok(await p.evaluate(()=>document.querySelector('#dsc .dsc-nav time .lg').textContent==='Semaine du 12 au 16 oct.'),'› : retour à cette semaine');
await p.click('#dsc .dsc-nav .dsc-nb:last-child');await pause(600);await finir();
const fu=await p.evaluate(()=>({titre:document.querySelector('#dsc .dsc-titre').textContent,dis:[...document.querySelectorAll('#dsc .swd2-c[data-c]')].every(b=>b.disabled),
  tout:!!document.getElementById('swd2-tout'),mot:!!document.getElementById('swd2-note'),pill:document.querySelector('#dsc .dsc-s-c .dsc-v').textContent}));
ok(/Ce qui t’attend la semaine prochaine/.test(fu.titre)&&fu.dis&&!fu.tout&&!fu.mot&&/À venir/.test(fu.pill),'› : la semaine prochaine, à venir (cases éteintes, ni « Tout est respecté » ni mot)');
await p.click('#dsc .dsc-auj');await pause(600);
ok(await p.evaluate(()=>document.querySelector('#dsc .dsc-auj').getAttribute('aria-pressed')==='true'&&document.querySelector('#dsc .dsc-s-mot').textContent==='S42'),'« Cette semaine » ramène à la semaine en cours');
// openRiskDay (le calendrier, l'Empire, le monde) ouvre la semaine du jour demandé ; une tuile ouvre sa semaine.
await p.evaluate(()=>{switchView('home');openRiskDay('2026-10-07')});await pause(700);
ok(await p.evaluate(()=>currentView==='risk'&&document.querySelector('#dsc .dsc-s-mot').textContent==='S41'),'openRiskDay(7 octobre) ouvre la semaine du 5 octobre');
await p.click('#dsc .swd2-w[data-lundi="2026-09-28"]');await pause(700);
ok(await p.evaluate(()=>document.querySelector('#dsc .dsc-s-mot').textContent==='S40'&&/Respecté/.test(document.querySelector('#dsc .dsc-s-c .dsc-v').textContent)),'une tuile des 12 semaines ouvre la sienne (S40, « Respecté »)');
await p.click('#dsc .dsc-auj');await pause(600);

// ═══ 9. Les règles du scalping, repliées ═══
await p.click('#dsc .swd2-sc-b');await pause(200);
const sc=await p.evaluate(()=>({ex:document.querySelector('#dsc .swd2-sc-b').getAttribute('aria-expanded'),hid:document.getElementById('swd2-sc-l').hidden,
  l:[...document.querySelectorAll('#swd2-sc-l li b')].map(b=>b.textContent),c:[...document.querySelectorAll('#swd2-sc-l li small')].map(b=>b.textContent)}));
ok(sc.ex==='true'&&!sc.hid&&sc.l.length===4&&sc.l.includes('Équation du risque remplie')&&sc.l.includes('Pas d’overtrading')&&sc.l.includes('Tradé dans la fenêtre')&&sc.c.some(x=>/Lucid 50K/.test(x)),
  'déplier les règles du scalping : '+sc.l.join(', '));
await p.click('#dsc .swd2-sc-b');await pause(150);
ok(await p.evaluate(()=>document.getElementById('swd2-sc-l').hidden&&document.querySelector('#dsc .swd2-sc-b').getAttribute('aria-expanded')==='false'),'et les replier');

// ═══ 10. Tout est respecté ═══
await p.click('#swd2-tout');await pause(400);await finir();
await p.waitForFunction(()=>{const b=document.querySelector('#dsc .dsc-sc b[data-val]');return !b||b.textContent===b.dataset.val},null,{timeout:4000}).catch(()=>{});
const t1=await p.evaluate(()=>{const qa=s=>[...document.querySelectorAll(s)];
  return {titre:document.querySelector('#dsc .dsc-titre').textContent,sc:document.querySelector('#dsc .dsc-sc b').textContent,pill:document.querySelector('#dsc .dsc-s-c .dsc-v').textContent,
    off:qa('#dsc .swd2-c[data-c]').filter(b=>b.getAttribute('aria-checked')!=='true').length,ring:qa('#dsc .dsc-cad-s .sg.on').length,
    bravo:!!document.querySelector('#dsc .dsc-bravo'),serie:document.querySelector('#dsc .dsc-k.serie b').textContent.replace(/\s+/g,' '),
    ton:document.getElementById('dsc-salle').className,tuile:document.querySelector('#dsc .swd2-w[data-lundi="2026-10-12"]').className}});
ok(/Semaine parfaite\. Tu as tenu parole\./.test(t1.titre)&&t1.sc===String(nCases)&&!t1.off&&t1.ring===nCases&&/Respecté/.test(t1.pill)&&t1.bravo,
  '« Tout est respecté » coche ce qui reste de la semaine : « '+t1.titre+' », '+t1.sc+' / '+nCases+', l’anneau plein, « Respecté »');
ok(t1.serie==='1 semaine'&&/\bt-ok\b/.test(t1.ton)&&/\bok\b/.test(t1.tuile),'la série s’allume (1 semaine), le pupitre et la tuile de la semaine au vert');
await shot('parfaite');

// ═══ 11. La croix d'une carte, « Configurer » ═══
await p.click('#dsc .swd2-carte[data-c="TOP-1-C"] .dsc-c-x');await pause(300);
const cf=await p.evaluate(()=>!!document.querySelector('.jda-ov'));
if(cf)await p.click('.jda-ok');await pause(500);
ok(cf&&await p.evaluate(()=>!document.querySelector('#dsc .swd2-carte[data-c="TOP-1-C"]')&&document.getElementById('dsc').classList.contains('swd2')),'la croix d’une carte efface ses règles (fenêtre de l’app) : la page de la semaine se redessine sans elle');
await p.click('#dsc-cfg-b');await pause(500);
const cfg=await p.evaluate(()=>({ouvert:!!document.querySelector('#dsc-cfg.on'),swing:[...document.querySelectorAll('#dsc-cfg .dsc-b b')].some(b=>b.textContent==='Exposition du week-end choisie')}));
await p.evaluate(()=>dscCfgEnregistrer());await pause(500);
ok(cfg.ouvert&&cfg.swing&&await p.evaluate(()=>document.getElementById('dsc').classList.contains('swd2')&&!document.querySelector('#dsc-cfg.on')),'« Configurer » : la bibliothèque du swing ; enregistrer redessine la semaine');

// ═══ 12. Les règles de la maison ═══
let d=await deborde();ok(!d.length,W+'×'+H+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
let rm=await reglesMaison();ok(!rm.title&&!rm.natif,'aucune bulle title, aucun menu ni case natifs');
if(tel)ok(!rm.petits.length,'au doigt, des cibles d’au moins 40 px '+(rm.petits.length?JSON.stringify(rm.petits.slice(0,6)):''));
// mouvement réduit : rien ne bouge
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{switchView('home');switchView('risk')});await pause(300);
const calme=await p.evaluate(()=>document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#dsc')&&a.playState==='running'}).length);
ok(!calme,'mouvement réduit : aucune animation dans la page ('+calme+')');
await p.emulateMedia({reducedMotion:'no-preference'});

// ═══ 13. La bascule : la page du Scalping, telle quelle ═══
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});renderRisk()});await pause(1500);await finir();await pause(200);
const sc2=await p.evaluate(()=>({swd2:document.getElementById('dsc').classList.contains('swd2'),titre:document.querySelector('#dsc .dsc-titre').textContent,
  its:[...document.querySelectorAll('#dsc .dsc-it')].map(b=>b.querySelector('b').textContent),cells:document.querySelectorAll('#dsc .swd2-c').length,badge:document.querySelector('#nav-risk').textContent}));
ok(!sc2.swd2&&!sc2.cells&&/Aujourd’hui, as-tu tenu parole/.test(sc2.titre)&&!sc2.its.includes('Stop posé à l’entrée')&&sc2.its.includes('Équation du risque remplie'),
  'revenir au Scalping : la page du jour, ses règles (pas celles du swing) ; le menu « '+sc2.badge+' »');
// Une fois la semaine faite : le Scalping dessiné après un passage en Swing est celui qu'on dessine en Scalping.
await p.evaluate(()=>renderRisk());await pause(1500);await finir();await pause(200);
const ref=await pageDsc();
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});renderRisk()});await pause(900);
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});renderRisk()});await pause(1500);await finir();await pause(200);
const apres=await pageDsc();
ok(apres===ref,'la semaine faite, Swing puis Scalping : la page du Scalping identique ('+apres.length+' caractères)');
// La bascule de la barre du haut (depuis l'accueil) : le compte de la Discipline dans le menu suit le mode.
const nb=await p.evaluate(()=>{switchView('home');jdModeChoisir('swing',{sans:1});const W=swd2Semaine(swLundi(todayISO()));
  const a=document.querySelector('#nav-risk').textContent;jdModeChoisir('scalping',{sans:1});return {a,att:W.done+'/'+W.due,b:document.querySelector('#nav-risk').textContent}});
ok(nb.a===nb.att&&nb.b===sc2.badge&&nb.a!==nb.b,'le menu suit la bascule : « Discipline '+nb.a+' » en Swing (la semaine), « '+nb.b+' » en Scalping (le jour)');

ok(!natives.length,'aucune boîte native '+(natives.length?JSON.stringify(natives):''));
ok(!errs.length,'aucune erreur de page '+(errs.length?JSON.stringify(errs.slice(0,4)):''));
await fin();
